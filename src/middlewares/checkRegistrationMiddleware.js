import { Sequelize } from "sequelize";
import sequelize from "../config/database.js";

export const checkRegistrationCompletion = async (req, res, next) => {
  const { user } = req;

  const sendIncompleteProfileResponse = () => {
    return res.status(401).json({
      restricted: true,
      warning:
        "Please complete your profile form before booking. Redirecting to your dashboard.",
      redirectionUrl: `${process.env.PAYMENT_REDIRECTION_URL}/registration`,
    });
  };

  if (!user) return next();
  if (user.role === "admin") return next();

  try {
    if (!user.id) return sendIncompleteProfileResponse();

    const [results] = await sequelize.query(
      `SELECT rpd.status AS registration_status
       FROM users u
       INNER JOIN registration_process_datas rpd ON u.registration_id = rpd.id
       WHERE u.id = :user_id`,
      {
        replacements: { user_id: user.id },
        type: Sequelize.QueryTypes.SELECT,
      }
    );

    const status = results?.registration_status;

    if (status === "pass") return next();
    return sendIncompleteProfileResponse();

  } catch (error) {
    console.error("Registration check error:", error);
    return res.status(500).json({ warning: "Internal server error." });
  }
};
