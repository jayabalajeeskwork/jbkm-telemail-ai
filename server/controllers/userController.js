
const getProfile = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        mobile: req.user.mobile,
        authProvider: req.user.authProvider
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch profile"
    });
  }
};

module.exports = { getProfile };
