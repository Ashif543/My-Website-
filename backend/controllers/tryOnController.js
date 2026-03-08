const Replicate = require("replicate");

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

exports.handleVirtualTryOn = async (req, res) => {
  try {
    console.log("Incoming body:", req.body);
    console.log("Sending request to Replicate...");

    if (!req.body.userImage || !req.body.clothImage) {
      return res.status(400).json({
        success: false,
        message: "Images are required"
      });
    }

    const output = await replicate.run(
      "yisol/idm-vton:0513734a452173b8173e907e3a59d19a36266e55b48528559432bd21c7d7e985",
      {
        input: {
          human_img: req.body.userImage,
          garm_img: req.body.clothImage
        }
      }
    );

    console.log("✅ Replicate response received:", output);

    return res.json({
      success: true,
      result: output
    });

  } catch (error) {
    console.error("Replicate Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
