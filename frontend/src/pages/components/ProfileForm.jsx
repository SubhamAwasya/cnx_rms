import { TextField, Button, Box } from '@mui/material';

const ProfileForm = () => (
  <Box component="form" sx={{ width: '100%', maxWidth: '400px' }}>
    <TextField
      fullWidth
      label="Username"
      variant="outlined"
      margin="normal"
      sx={{ input: { color: '#fff' } }}
    />
    <Button 
      variant="contained" 
      sx={{ 
        mt: 2,
        background: 'linear-gradient(135deg, #0096ff 0%, #0066ff 100%)'
      }}
    >
      Update Profile
    </Button>
  </Box>
);

export default ProfileForm;