import PumpHistory from '../models/PumpHistoryData.js';

export const getLastHistoryForMobile = async (req, res) => {
  try {
    const { imei } = req.params;

    if (!imei) {
      return res.status(400).json({
        ok: false,
        message: 'IMEI required',
      });
    }

    const last = await PumpHistory.findOne({
      'payload.IMEI': imei,
    })
      .sort({ createdAt: -1 })
      .lean();

    if (!last) {
      return res.json({
        ok: true,
        data: null,
        message: 'No history found',
      });
    }

    return res.json({
      ok: true,
      data: last.payload,
      timestamp: last.createdAt,
    });

  } catch (err) {
    console.error('Mobile last-history error:', err);
    res.status(500).json({
      ok: false,
      message: 'Server error',
    });
  }
};
