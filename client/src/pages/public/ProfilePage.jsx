import React from 'react';
import Profile from '../../components/common/Profile';

const ProfilePage = () => {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('userData'));
  } catch (e) {}
  return <Profile user={user} />;
};

export default ProfilePage; 