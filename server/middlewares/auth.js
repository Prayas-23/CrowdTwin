import jwt from "jsonwebtoken";
//This userAuth is a middleware in which when the token is passed in the header in postman then this acted as a middleware and it took the token from it and verified the token against the userLogin using the JWT_SECRET key and then added a property userId to the object
const userAuth = async (req, res, next) => {
  const { token } = req.headers;
  //   console.log(token);
  if (!token) {
    res.json({ success: false, message: "Not Authorized.Login Again" });
  }
  try {
    const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);
    if (tokenDecode.id) {
      req.body.userId = tokenDecode.id;
    } else {
      res.json({ success: false, message: "Not Authorized.Login Again " });
    }
    next();
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

export default userAuth;
