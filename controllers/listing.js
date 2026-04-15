const Listing = require("../models/listing");
const ExpressError = require("../utils/expresserror.js");
const { listingSchema } = require("../schema.js");


module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listing/index.ejs", {allListings,
        mapToken: process.env.MAP_TOKEN
    });
};

module.exports.renderNewForm = (req, res) => {
  console.log(req.user);
  if (!req.isAuthenticated()) {
    return res.redirect("/login");
  }
  res.render("listing/new.ejs");
};


module.exports.showListing =  ( async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate("reviews").populate("owner");
if(! listing) {
  req.flash("error", "listing does not exist");
  return res.redirect("/listings");
}
console.log(listing);
  res.render("listing/show.ejs", { listing });
});



module.exports.createListing =  async (req, res) => {

  let url = req.file.path;
  let filename = req.file.filename;


  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = {url, filename};
   await newListing.save();
   console.log(req.User);
  res.redirect("/listings");
};



module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you trying to edit for does not exist!");
    res.redirect("/listings");
  }
   let imageUrl = listing.image.url;
   imageUrl = imageUrl.replace("/upload", "/upload/w_400,h_200");
  res.render("listing/edit", { listing, imageUrl });
};



module.exports.updateListing =  ( async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing });

    if (typeof req.file !== 'undefined') {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url, filename };
        await listing.save();
    }  
  res.redirect(`/listings/${id}`);
});

module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
   req.flash("success", "Listing Deleted");
  res.redirect("/listings");
};

