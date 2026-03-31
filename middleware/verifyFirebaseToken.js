const admin = require("../config/firebaseAdmin.js");

const verifyToken = async (req, res, next) => {
  // const { token } = req.body;
  const token = req.body.token || req.headers.authorization?.split(" ")[1];

  // console.log("Verifying token:", token);

  if (!token) return res.status(401).send("No token");

  try {
    const decoded = await admin.auth().verifyIdToken(token);

    req.user = decoded; 
    next();
  } catch (err) {
    res.status(401).send("Invalid token");
  }
};

module.exports = verifyToken;