var express = require('express');
var router = express.Router();
let userModel = require('../schemas/users')

router.get('/', async function (req, res, next) {
  try {
    let data = await userModel.find({ isDeleted: false }).populate('role');
    res.send(data);
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.find({ isDeleted: false, _id: id }).populate('role');
    if (result.length) {
      res.send(result[0]);
    } else {
      res.status(404).send({ message: "ID NOT FOUND" });
    }
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.post('/', async function (req, res) {
  try {
    // extract required values from body and default for others will be handled by schema
    let newUser = new userModel({
      username: req.body.username,
      password: req.body.password,
      email: req.body.email,
      fullName: req.body.fullName,
      avatarUrl: req.body.avatarUrl,
      status: req.body.status,
      role: req.body.role,
      loginCount: req.body.loginCount
    });
    // Remove undefined properties before save so mongoose defaults take over
    Object.keys(newUser.toObject()).forEach(key => newUser[key] === undefined && delete newUser[key]);

    await newUser.save();
    res.send(newUser);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/enable', async function (req, res) {
  try {
    let { email, username } = req.body;
    if (!email || !username) {
      return res.status(400).send({ message: "Vui lòng cung cấp email và username" });
    }

    let result = await userModel.findOne({ email: email, username: username, isDeleted: false });
    if (result) {
      result.status = true;
      await result.save();
      res.send(result);
    } else {
      res.status(404).send({ message: "Thông tin email/username không chính xác hoặc user không tồn tại" });
    }
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

router.post('/disable', async function (req, res) {
  try {
    let { email, username } = req.body;
    if (!email || !username) {
      return res.status(400).send({ message: "Vui lòng cung cấp email và username" });
    }

    let result = await userModel.findOne({ email: email, username: username, isDeleted: false });
    if (result) {
      result.status = false;
      await result.save();
      res.send(result);
    } else {
      res.status(404).send({ message: "Thông tin email/username không chính xác hoặc user không tồn tại" });
    }
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

router.put('/:id', async function (req, res) {
  try {
    let id = req.params.id;
    let result = await userModel.findByIdAndUpdate(
      id, req.body, { new: true }
    );
    if (result) {
      res.send(result);
    } else {
      res.status(404).send({ message: "ID NOT FOUND" });
    }
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.delete('/:id', async function (req, res) {
  try {
    let id = req.params.id;
    let result = await userModel.findOne({ isDeleted: false, _id: id });
    if (result) {
      result.isDeleted = true;
      await result.save();
      res.send(result);
    } else {
      res.status(404).send({ message: "ID NOT FOUND" });
    }
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

module.exports = router;
