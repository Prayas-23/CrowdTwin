import nodemailer from "nodemailer";

const sendEmail=async(count)=>{
    const transporter=nodemailer.createTransport({
      service:"gmail",
      port:465,
      secure:true,
      logger:true,
      debug:true,
      secureConnection:false,
      auth:{
        user:"adityapati2004@gmail.com",
        pass:"oqzzgzfkeinpvanp"
      },
      tls:{
        rejectUnauthorized:true,
      }
    });

    const mailOptions={
      from:"adityapati2004@gmail.com",
      to:"adityapati2004@gmail.com",
      subject:"🚨 Crowd Limit Exceeded",
      text:`Warning! The crowd count has exceeded the threshold.\n\nCurrent Count: ${count}`
    };

    try{
    await transporter.sendMail(mailOptions);
    console.log("✅ Email sent ");
    }catch(err){
     console.error('❌ Failed to send email:', err);
    }
  }

  export default sendEmail;