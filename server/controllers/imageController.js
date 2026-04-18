import axios from "axios";
import userModel from "../models/userModel.js";
import FormData from "form-data";

const generateImage = async (req, res) => {
  try {
    const { userId, prompt } = req.body;
    const user = await userModel.findById(userId);

    // Check if user or prompt is missing
    if (!user || !prompt) {
      return res.json({ success: false, message: "Missing Details" });
    }

    // Check if the user has sufficient credits
    if (user.creditBalance === 0 || user.creditBalance < 0) {
      return res.json({
        success: false,
        message: "No Credit Balance",
        creditBalance: user.creditBalance,
      });
    }

    const formData = new FormData();
    formData.append("prompt", prompt);

    // Request for API request using axios
    const { data } = await axios.post(
      "https://clipdrop-api.co/text-to-image/v1",
      formData,
      {
        headers: {
          "x-api-key": process.env.CLIPDROP_API,
        },
        responseType: "arraybuffer",
      }
    );

    // Convert the image data to base64
    const base64Image = Buffer.from(data, "binary").toString("base64");
    const resultImage = `data:image/png;base64,${base64Image}`;

    // Reduce credit balance
    await userModel.findOneAndUpdate(user._id, {
      creditBalance: user.creditBalance - 1,
    });

    // Return the result with the updated credit balance and image
    return res.json({
      success: true,
      message: "Image Generated",
      creditBalance: user.creditBalance - 1, // Since you've already updated the user model, use the updated balance
      resultImage,
    });
  } catch (err) {
    console.log(err);
    return res.json({ success: false, message: err.message });
  }
};

export default generateImage;
