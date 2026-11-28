import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const ClientRegisterSchema = new mongoose.Schema({
  clientName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  clientCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    default:"CNX001"
    // validate: {
    //   validator: function(v) {
    //     return /^[A-Z0-9]{4,10}$/.test(v);
    //   },
    //   message: props => `${props.value} is not a valid client code! (4-10 alphanumeric characters)`
    // }
  },
  clientId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    // validate: {
    //   validator: function(v) {
    //     return /^[a-zA-Z0-9_-]{1,23}$/.test(v);
    //   },
    //   message: props => `${props.value} is not a valid client ID! (1-23 alphanumeric characters with - or _)`
    // }
  },
  ip: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(v);
      },
      message: props => `${props.value} is not a valid IP address!`
    }
  },
  port: {
    type: Number,
    required: true,
    min: 1,
    max: 65535
  },
  username: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 50
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: true // Don't return password by default in queries
  },
  parentId: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'deacitivated'],
    default: 'active'
  },
}, { 
  timestamps: true,
  // toJSON: { 
  //   virtuals: true,
  //   transform: function(doc, ret) {
  //     delete ret.password; // Ensure password is never sent in JSON responses
  //     return ret;
  //   }
  // },
  // toObject: { 
  //   virtuals: true,
  //   transform: function(doc, ret) {
  //     delete ret.password; // Ensure password is never sent in object responses
  //     return ret;
  //   }
  // }
});

// Indexes for faster queries
// ClientRegisterSchema.index({ clientName: 1 });
// ClientRegisterSchema.index({ clientCode: 1 });
// ClientRegisterSchema.index({ clientId: 1 });
// ClientRegisterSchema.index({ ip: 1 });
// ClientRegisterSchema.index({ status: 1 });

// Middleware to hash password before saving
// ClientRegisterSchema.pre('save', async function(next) {
//   if (!this.isModified('password')) return next();
  
//   try {
//     const salt = await bcrypt.genSalt(10);
//     this.password = await bcrypt.hash(this.password, salt);
//     next();
//   } catch (err) {
//     next(err);
//   }
// });

// // Method to compare passwords
// ClientRegisterSchema.methods.comparePassword = async function(candidatePassword) {
//   return await bcrypt.compare(candidatePassword, this.password);
// };

export default mongoose.model('ClientRegisterSchema', ClientRegisterSchema);


