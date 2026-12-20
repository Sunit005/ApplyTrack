import JobApplication from '../models/JobApplication.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { APPLICATION_STATUSES } from '../utils/constants.js';

const MONTH_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const buildMonthlyTimeline = (aggregatedRows, monthsToShow = 6) => {
  const countsByMonth = new Map(aggregatedRows.map((row) => [row._id, row.count]));

  const now = new Date();
  const points = [];
  for (let offset = monthsToShow - 1; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    points.push({
      month: key,
      label: MONTH_FORMATTER.format(date),
      count: countsByMonth.get(key) || 0,
    });
  }

  // Also include any older/future months that actually have records so nothing is hidden
  const existingKeys = new Set(points.map((p) => p.month));
  const extraPoints = aggregatedRows
    .filter((row) => row._id && !existingKeys.has(row._id))
    .map((row) => {
      const [yearStr, monthStr] = row._id.split('-');
      const date = new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1, 1));
      return {
        month: row._id,
        label: MONTH_FORMATTER.format(date),
        count: row.count,
      };
    });

  return [...points, ...extraPoints].sort((a, b) => a.month.localeCompare(b.month));
};

/**
 * GET /api/dashboard/stats
 * Aggregates real-time statistics directly from MongoDB.
 */
export const getDashboardStats = asyncHandler(async (_req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [statusCounts, monthlyRows, recentApplications, upcomingInterviews] = await Promise.all([
    JobApplication.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    JobApplication.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$applicationDate' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    JobApplication.find()
      .sort({ applicationDate: -1, createdAt: -1 })
      .limit(5)
      .lean(),
    JobApplication.find({
      interviewDate: { $gte: startOfToday },
      status: { $ne: 'Rejected' },
    })
      .sort({ interviewDate: 1 })
      .limit(5)
      .lean(),
  ]);

  const countMap = new Map(statusCounts.map((item) => [item._id, item.count]));

  const applied = countMap.get('Applied') || 0;
  const interview = countMap.get('Interview') || 0;
  const offered = countMap.get('Offered') || 0;
  const rejected = countMap.get('Rejected') || 0;
  const total = applied + interview + offered + rejected;

  const statusDistribution = APPLICATION_STATUSES.map((status) => ({
    status,
    count: countMap.get(status) || 0,
  }));

  const applicationsOverTime = buildMonthlyTimeline(monthlyRows, 6);

  res.status(200).json({
    success: true,
    data: {
      summary: {
        total,
        applied,
        interview,
        offered,
        rejected,
      },
      statusDistribution,
      applicationsOverTime,
      recentApplications,
      upcomingInterviews,
    },
  });
});
