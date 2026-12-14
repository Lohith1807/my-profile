import { authService } from '../services/authService.js';
import { validateOtpRequest, validateOtpCode } from '../validators/portfolioValidator.js';

export const authController = {
  async requestOtp(req, res, next) {
    try {
      const credentials = validateOtpRequest(req.body);
      const result = await authService.requestOtp(credentials);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async verifyOtp(req, res, next) {
    try {
      const otp = validateOtpCode(req.body);
      const result = await authService.verifyOtp(otp);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  verifySession(req, res) {
    res.json({ valid: true, username: req.user.username, role: req.user.role });
  }
};
