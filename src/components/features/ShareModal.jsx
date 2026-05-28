import { useState } from 'react';
import { motion } from 'framer-motion';
import { Share2, Copy, Check, ExternalLink, QrCode } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useResumeStore } from '../../store/useResumeStore';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';

export default function ShareModal({ isOpen, onClose }) {
  const [copied, setCopied] = useState(false);
  const { getActiveResume } = useResumeStore();
  const resume = getActiveResume();

  if (!resume) return null;

  const shareUrl = `${window.location.origin}/preview/${resume.shareId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const handleOpenLink = () => {
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Share Resume" size="sm">
      <div className="p-6 space-y-5">
        {/* Description */}
        <p className="text-sm text-surface-500 dark:text-surface-400">
          Share your resume as a beautiful public webpage. Anyone with this link can view it — no login required.
        </p>

        {/* URL Box */}
        <div className="flex items-center gap-2 p-3 rounded-xl bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
          <p className="flex-1 text-xs font-mono text-surface-600 dark:text-surface-300 truncate">
            {shareUrl}
          </p>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="flex-shrink-0"
            title="Copy link"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center gap-3 py-2">
          <div className="p-3 bg-white rounded-2xl shadow-sm border border-surface-100">
            <QRCodeSVG
              value={shareUrl}
              size={140}
              level="M"
              includeMargin={false}
            />
          </div>
          <p className="text-xs text-surface-400 text-center">Scan to open on mobile</p>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            variant="primary"
            leftIcon={<Copy className="w-3.5 h-3.5" />}
            onClick={handleCopy}
            className="flex-1"
          >
            {copied ? 'Copied!' : 'Copy Link'}
          </Button>
          <Button
            variant="secondary"
            leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
            onClick={handleOpenLink}
          >
            Open
          </Button>
        </div>

        {/* Note */}
        <p className="text-xs text-surface-400 text-center">
          💡 This link uses your local resume data. For a permanent shareable link, sign up to save to the cloud.
        </p>
      </div>
    </Modal>
  );
}
