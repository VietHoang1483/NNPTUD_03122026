var express = require('express');
var router = express.Router();
let roleModel = require('../schemas/roles')

router.get('/', async function (req, res, next) {
  try {
    let data = await roleModel.find({ isDeleted: false });
    res.send(data);
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.find({ isDeleted: false, _id: id });
    if (result.length) {
      res.send(result[0]);
    } else {
      res.status(404).send({ message: "ID NOT FOUND" });
    }
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.get('/:id/users', async function (req, res, next) {
  try {
    let id = req.params.id;
    // Require the userModel inside the route to avoid circular dependency
    // or you can require it at the top level
    let userModel = require('../schemas/users');
    
    // Validate if role exists first
    let role = await roleModel.findOne({ isDeleted: false, _id: id });
    if (!role) {
      return res.status(404).send({ message: "Role ID NOT FOUND" });
    }

    // Find all users with that role
    let users = await userModel.find({ isDeleted: false, role: id }).populate('role');
    res.send(users);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

router.post('/', async function (req, res) {
  try {
    let newRole = new roleModel({
      name: req.body.name,
      description: req.body.description
    });
    await newRole.save();
    res.send(newRole);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.put('/:id', async function (req, res) {
  try {
    let id = req.params.id;
    let result = await roleModel.findByIdAndUpdate(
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
    let result = await roleModel.findOne({ isDeleted: false, _id: id });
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
