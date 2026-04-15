const express = require("express");
const router = express.Router();
const WrapAsync = require("../utils/wrapAsync.js");
const { listingSchema } = require("../schema.js");
const ExpressError = require("../utils/expresserror.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner } = require("../middleware.js");

const listingController = require("../controllers/listing.js");

const multer  = require('multer');
const {storage } = require("../cloudConfig.js");
const upload = multer({ storage });


const validateListing = (req,res, next) => {
  let {error} = listingSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(".");
    throw new ExpressError(400, errMsg);
    } else {
      next();
    }
  };

// index Route 
router
 .route("/")
 .get(listingController.index)
 .post (isLoggedIn,
  upload.single('image'),
       (listingController.createListing)
      );

// New Route 
router.get("/new", isLoggedIn, listingController.renderNewForm);


// update delete Route 

  router
  .route("/:id")
      .get((listingController.showListing))

      .put(isLoggedIn,isOwner, 
          upload.single('image'),
          (listingController.updateListing))

      .delete( isLoggedIn,isOwner,(listingController.destroyListing));



//Edit Route
router.get("/:id/edit",isLoggedIn, isOwner, (listingController.renderEditForm));





module.exports = router;


