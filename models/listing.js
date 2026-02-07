// listing.js
const mongoose = require("mongoose");
const Review = require("./review.js");
const Schema = mongoose.Schema;

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  image: {
    url:String,
    filename:String,
  },
  price: Number,
  location: String,
  country: String,

  geometry: {
    type: {
      type: String,
      enum: ["Point"],
     
    },
    coordinates: {
      type: [Number], // [lng, lat] also used mongoose geocode for this
      
    },
  },
  reviews:[
    {type:Schema.Types.ObjectId,
      ref:"Review",
    },
  ],
  

  owner :{
    type: Schema.Types.ObjectId,
    ref :"User",
  },
});

//delte listing reviews when listing is deleted
listingSchema.post("findOneAndDelete",async (listing)=>{
  if(listing){
    await Review.deleteMany({_id:{$in:listing.reviews}});
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
