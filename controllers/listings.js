
const Listing = require("../models/listing");
const fetch = require("node-fetch");

//helper function for geocoding
async function geocodeLocation(location) {
  if (!location) return null;

  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`,
    {
      headers: {
        "User-Agent": "wanderlust-project/1.0 (manishasharma2004ms@email.com)",
      },
    }
  );

  const data = await res.json();

  if (!data || data.length === 0) return null;

  return {
    lat: parseFloat(data[0].lat),
    lng: parseFloat(data[0].lon),
  };
}


module.exports.index = async(req,res)=>{
   const allListings = await  Listing.find({});
    res.render("listings/index.ejs",{allListings});
};

module.exports.renderNewForm =  (req,res)=>{ 
    res.render("listings/new.ejs")
};

module.exports.showListing = async(req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id)
    .populate({
        path:"reviews",
        populate:{
            path:"author",
        },
    })
    .populate("owner");
    if(!listing){
         req.flash("error","Listing you requested for does not exist!")
         res.redirect("/listings");
    }
    console.log(listing);
    res.render("listings/show.ejs",{listing});
};

module.exports.createListing = async(req,res,next) => {
    try {
        let url = req.file.path;
        let filename = req.file.filename;

        // Create the listing from form data
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = { url, filename };

        // FORWARD GEOCODING: get coordinates
        const geoData = await geocodeLocation(req.body.listing.location);
        if (geoData) {
            newListing.geometry = {
                type: "Point",
                coordinates: [geoData.lng, geoData.lat]
            };
        }

        await newListing.save();
        req.flash("success", "New Listing created successfully!");
        res.redirect("/listings");
    } catch (err) {
        next(err);
    }
};



module.exports.renderEditForm = async(req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
         req.flash("error","Listing you requested for does not exist!")
         res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl=originalImageUrl.replace("/upload","/upload/h_300,w_250");
    res.render("listings/edit.ejs",{listing,originalImageUrl});
    };

module.exports.updateListing = async(req,res) => {
    let { id} = req.params;
   let listing= await Listing.findByIdAndUpdate(id,{$set: req.body.listing});
   if (typeof req.file !=="undefined"){
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = {url,filename};
    await listing.save();
   } 
   
   req.flash("success"," Listing update successfully!")
   res.redirect(`/listings/${id}`);
    };

    module.exports.destroyListing = async(req,res)=>{
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
     req.flash("success"," Listing Deleted successfully!")
    res.redirect("/listings");
}