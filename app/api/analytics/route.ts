import { NextResponse } from "next/server";
import { BetaAnalyticsDataClient } from "@google-analytics/data";

// Helper to format mock statistics if actual fetch fails or credentials are unset
function getMockData(reason: string) {
  return {
    demoMode: true,
    reason: reason,
    totalViews: 1420,
    activeUsers: 85,
    topPages: [
      { pageTitle: "Home Page (หน้าหลัก)", pagePath: "/", pageViews: 730 },
      { pageTitle: "Portfolio Page (ผลงานสะสม)", pagePath: "/portfolio", pageViews: 410 },
      { pageTitle: "About Me (เกี่ยวกับฉัน)", pagePath: "/about", pageViews: 180 },
      { pageTitle: "Contact Me (ติดต่อเรา)", pagePath: "/contact", pageViews: 100 },
    ],
    viewsOverTime: [
      { date: "May 25", views: 35 },
      { date: "May 26", views: 42 },
      { date: "May 27", views: 50 },
      { date: "May 28", views: 48 },
      { date: "May 29", views: 55 },
      { date: "May 30", views: 60 },
      { date: "May 31", views: 68 },
    ],
  };
}

export async function GET() {
  const propertyId = process.env.GA_PROPERTY_ID;
  const clientEmail = process.env.GA_CLIENT_EMAIL;
  const privateKey = process.env.GA_PRIVATE_KEY;
  console.log("propertyId", propertyId);
  console.log("clientEmail", clientEmail);
  console.log("privateKey", privateKey);


  // Fall back to Demo Mode if environment variables are missing
  if (!propertyId || !clientEmail || !privateKey) {
    return NextResponse.json(
      getMockData("ยังไม่มีการตั้งค่า credentials หรือตั้งไม่ครบในไฟล์ .env.local (ต้องการ GA_PROPERTY_ID, GA_CLIENT_EMAIL และ GA_PRIVATE_KEY)")
    );
  }

  try {
    // Un-escape and clean the private key string
    const formattedPrivateKey = privateKey.replace(/\\n/g, "\n").replace(/^"|"$/g, "");

    const analyticsDataClient = new BetaAnalyticsDataClient({
      credentials: {
        client_email: clientEmail,
        private_key: formattedPrivateKey,
      },
    });

    // 1. Run Summary Statistics (Page Views & Active Users)
    const [summaryResponse] = await analyticsDataClient.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
      metrics: [
        { name: "screenPageViews" },
        { name: "activeUsers" },
      ],
    });

    // 2. Run Top Visited Pages (Title, Path and Views)
    const [topPagesResponse] = await analyticsDataClient.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
      dimensions: [
        { name: "pageTitle" },
        { name: "pagePath" },
      ],
      metrics: [{ name: "screenPageViews" }],
      limit: 5,
      orderBys: [
        {
          metric: { metricName: "screenPageViews" },
          desc: true,
        },
      ],
    });

    // 3. Run Page Views Over Time (Date and Views)
    const [viewsOverTimeResponse] = await analyticsDataClient.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
      dimensions: [{ name: "date" }],
      metrics: [{ name: "screenPageViews" }],
      orderBys: [
        {
          dimension: { dimensionName: "date" },
          desc: false,
        },
      ],
    });

    // Parse totals
    const summaryRow = summaryResponse.rows?.[0];
    const totalViews = parseInt(summaryRow?.metricValues?.[0]?.value || "0", 10);
    const activeUsers = parseInt(summaryRow?.metricValues?.[1]?.value || "0", 10);

    // Parse top pages list
    const topPages = (topPagesResponse.rows || []).map((row) => ({
      pageTitle: row.dimensionValues?.[0]?.value || "Unknown",
      pagePath: row.dimensionValues?.[1]?.value || "/",
      pageViews: parseInt(row.metricValues?.[0]?.value || "0", 10),
    }));

    // Parse page views over time list
    const viewsOverTime = (viewsOverTimeResponse.rows || []).map((row) => {
      const rawDate = row.dimensionValues?.[0]?.value || ""; // Format: YYYYMMDD
      let dateStr = rawDate;
      if (rawDate.length === 8) {
        const monthNum = parseInt(rawDate.substring(4, 6), 10);
        const day = parseInt(rawDate.substring(6, 8), 10);
        const monthNames = [
          "Jan", "Feb", "Mar", "Apr", "May", "Jun", 
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];
        dateStr = `${monthNames[monthNum - 1]} ${day}`;
      }
      return {
        date: dateStr,
        views: parseInt(row.metricValues?.[0]?.value || "0", 10),
      };
    });

    return NextResponse.json({
      demoMode: false,
      totalViews,
      activeUsers,
      topPages,
      viewsOverTime,
    });
  } catch (error: any) {
    console.error("Google Analytics Data API Error (Switching to Demo Mode):", error);
    return NextResponse.json(
      getMockData(`เกิดข้อผิดพลาดในการดึงข้อมูลหรือเรื่องสิทธิ์การเข้าถึง (สลับเข้าสู่โหมดจำลองอัตโนมัติ): ${error?.message || error}`)
    );
  }
}
