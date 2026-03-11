import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { uploadFile } from '../services/api';

const ACCEPTED_TYPES = '.csv,.xlsx,.xls';
const MAX_SIZE_MB = 10;

const STATUS = {
  IDLE: 'idle',
  UPLOADING: 'uploading',
  GENERATING: 'generating',
  SUCCESS: 'success',
  ERROR: 'error',
};

export default function FileUpload() {
  const [status, setStatus] = useState(STATUS.IDLE);
  const [progress, setProgress] = useState(0);
  const [summary, setSummary] = useState('');
  const fileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm();

  const selectedFile = watch('file');

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        toast.error(`File size exceeds ${MAX_SIZE_MB}MB limit.`);
        e.target.value = '';
        return;
      }
      setValue('file', file, { shouldValidate: true });
    }
  };

  const onSubmit = async (data) => {
    const file = data.file;
    if (!file) {
      toast.error('Please select a file to upload.');
      return;
    }

    try {
      setStatus(STATUS.UPLOADING);
      setProgress(0);
      setSummary('');

      const onUploadProgress = (evt) => {
        const pct = Math.round((evt.loaded * 100) / (evt.total || 1));
        setProgress(pct);
        if (pct >= 100) setStatus(STATUS.GENERATING);
      };

      const result = await uploadFile(file, data.email, onUploadProgress);

      setStatus(STATUS.SUCCESS);
      setSummary(result?.data?.summary || '');
      toast.success('Summary generated and sent to your email!');
      reset();
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setStatus(STATUS.ERROR);
      const msg =
        err?.response?.data?.message || err.message || 'Something went wrong.';
      toast.error(msg);
    }
  };

  const statusConfig = {
    [STATUS.IDLE]: null,
    [STATUS.UPLOADING]: {
      color: 'text-blue-600',
      bg: 'bg-blue-50 border-blue-200',
      icon: '⏳',
      text: `Uploading file... ${progress}%`,
    },
    [STATUS.GENERATING]: {
      color: 'text-indigo-600',
      bg: 'bg-indigo-50 border-indigo-200',
      icon: '🤖',
      text: 'Generating AI summary...',
    },
    [STATUS.SUCCESS]: {
      color: 'text-green-600',
      bg: 'bg-green-50 border-green-200',
      icon: '✅',
      text: 'Summary generated and emailed successfully!',
    },
    [STATUS.ERROR]: {
      color: 'text-red-600',
      bg: 'bg-red-50 border-red-200',
      icon: '❌',
      text: 'Something went wrong. Please try again.',
    },
  };

  const currentStatus = statusConfig[status];
  const isProcessing = status === STATUS.UPLOADING || status === STATUS.GENERATING;

  return (
    <div className="w-full max-w-xl mx-auto">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* File Upload Area */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Upload Sales Data
          </label>
          <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-indigo-400 transition-colors bg-white">
            <input
              type="file"
              accept={ACCEPTED_TYPES}
              ref={fileInputRef}
              onChange={onFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={isProcessing}
            />
            <div className="space-y-2">
              <div className="text-4xl">📂</div>
              <p className="text-sm text-gray-600">
                {selectedFile?.name ? (
                  <span className="font-medium text-indigo-600">{selectedFile.name}</span>
                ) : (
                  <>
                    <span className="font-medium text-indigo-600 hover:text-indigo-500">
                      Click to upload
                    </span>{' '}
                    or drag and drop
                  </>
                )}
              </p>
              <p className="text-xs text-gray-400">CSV or XLSX up to {MAX_SIZE_MB}MB</p>
            </div>
          </div>
          <input type="hidden" {...register('file', { required: 'Please select a file.' })} />
          {errors.file && (
            <p className="mt-1 text-sm text-red-500">{errors.file.message}</p>
          )}
        </div>

        {/* Email Input */}
        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
            Recipient Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="name@company.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm bg-white"
            disabled={isProcessing}
            {...register('email', {
              required: 'Email is required.',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Please enter a valid email address.',
              },
            })}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isProcessing}
          className={`w-full py-3 px-6 rounded-lg font-semibold text-white text-sm transition-all ${
            isProcessing
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-lg hover:shadow-xl'
          }`}
        >
          {isProcessing ? (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Processing...
            </span>
          ) : (
            '🚀 Generate Summary'
          )}
        </button>
      </form>

      {/* Status Indicator */}
      {currentStatus && (
        <div
          className={`mt-6 p-4 rounded-lg border ${currentStatus.bg} flex items-start gap-3 transition-all`}
        >
          <span className="text-xl">{currentStatus.icon}</span>
          <p className={`text-sm font-medium ${currentStatus.color}`}>
            {currentStatus.text}
          </p>
        </div>
      )}

      {/* Upload Progress Bar */}
      {status === STATUS.UPLOADING && (
        <div className="mt-3 w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Generating Spinner */}
      {status === STATUS.GENERATING && (
        <div className="mt-4 flex justify-center">
          <div className="flex items-center gap-2 text-indigo-600">
            <svg
              className="animate-spin h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            <span className="text-sm font-medium">AI is analyzing your data...</span>
          </div>
        </div>
      )}

      {/* Summary Preview */}
      {status === STATUS.SUCCESS && summary && (
        <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            📋 Generated Summary Preview
          </h3>
          <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border border-gray-100">
            {summary}
          </div>
        </div>
      )}
    </div>
  );
}
