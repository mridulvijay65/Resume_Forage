import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Link2, GitFork, Globe, Camera, X } from 'lucide-react';
import Input from '../ui/Input';
import { useResumeStore } from '../../store/useResumeStore';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function PersonalInfoForm() {
  const { getActiveData, updatePersonalInfo } = useResumeStore();
  const data = getActiveData();
  const info = data.personalInfo;

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Photo must be under 5MB');
      return;
    }

    const token = useAuthStore.getState().token;
    if (token) {
      const uploadToastId = toast.loading('Uploading photo...');
      try {
        const formData = new FormData();
        formData.append('photo', file);
        const { data } = await api.post('/upload/photo', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        updatePersonalInfo('photo', data.url);
        toast.success('Photo uploaded!', { id: uploadToastId });
      } catch (err) {
        console.error('Cloud upload failed:', err);
        toast.error(err.response?.data?.message || 'Failed to upload photo.', { id: uploadToastId });
      }
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        updatePersonalInfo('photo', e.target.result);
        toast.success('Photo uploaded locally!');
      };
      reader.readAsDataURL(file);
    }
  }, [updatePersonalInfo]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 1,
  });

  const field = (key, props) => ({
    value: info[key] || '',
    onChange: (e) => updatePersonalInfo(key, e.target.value),
    ...props,
  });

  return (
    <div className="space-y-5">
      {/* Photo Upload */}
      <div className="flex items-start gap-4">
        <div
          {...getRootProps()}
          className={`
            relative w-20 h-20 rounded-2xl border-2 border-dashed cursor-pointer
            flex items-center justify-center overflow-hidden flex-shrink-0
            transition-all duration-200
            ${isDragActive
              ? 'border-brand-400 bg-brand-50 dark:bg-brand-950'
              : 'border-surface-300 dark:border-surface-600 hover:border-brand-400 hover:bg-surface-50 dark:hover:bg-surface-800'
            }
          `}
        >
          <input {...getInputProps()} />
          {info.photo ? (
            <>
              <img src={info.photo} alt="Profile" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1 text-surface-400">
              <Camera className="w-5 h-5" />
              <span className="text-[10px] font-medium text-center leading-tight">Upload Photo</span>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2">
          {info.photo && (
            <button
              type="button"
              onClick={() => updatePersonalInfo('photo', null)}
              className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 transition-colors"
            >
              <X className="w-3 h-3" /> Remove photo
            </button>
          )}
          <p className="text-xs text-surface-500 dark:text-surface-400 leading-relaxed">
            Upload a professional headshot. JPG, PNG up to 5MB.<br />
            Recommended: 400×400px square crop.
          </p>
          <p className="text-[10px] text-brand-600 dark:text-brand-400 font-medium">
            Note: Photo only appears in the Modern template.
          </p>
        </div>
      </div>

      {/* Name Row */}
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="First Name"
          placeholder="John"
          maxLength={50}
          showCount
          {...field('firstName')}
        />
        <Input
          label="Last Name"
          placeholder="Doe"
          maxLength={50}
          showCount
          {...field('lastName')}
        />
      </div>

      {/* Title */}
      <Input
        label="Professional Title"
        placeholder="Full Stack Developer"
        maxLength={80}
        showCount
        leftIcon={<User className="w-4 h-4" />}
        hint="Your current or desired job title"
        {...field('title')}
      />

      {/* Contact Row */}
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Email"
          type="email"
          placeholder="john@example.com"
          leftIcon={<Mail className="w-4 h-4" />}
          {...field('email')}
        />
        <Input
          label="Phone"
          type="tel"
          placeholder="+1 (555) 000-0000"
          leftIcon={<Phone className="w-4 h-4" />}
          {...field('phone')}
        />
      </div>

      {/* Location */}
      <Input
        label="Location"
        placeholder="San Francisco, CA"
        leftIcon={<MapPin className="w-4 h-4" />}
        hint="City, State or City, Country"
        {...field('location')}
      />

      {/* Social Links */}
      <div className="space-y-3">
        <p className="label">Social & Portfolio Links</p>
        <Input
          placeholder="linkedin.com/in/johndoe"
          leftIcon={<Link2 className="w-4 h-4 text-[#0A66C2]" />}
          {...field('linkedin')}
        />
        <Input
          placeholder="github.com/johndoe"
          leftIcon={<GitFork className="w-4 h-4" />}
          {...field('github')}
        />
        <Input
          placeholder="johndoe.dev"
          leftIcon={<Globe className="w-4 h-4 text-green-500" />}
          {...field('portfolio')}
        />
      </div>
    </div>
  );
}
