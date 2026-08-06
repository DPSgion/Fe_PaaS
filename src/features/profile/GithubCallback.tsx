import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { githubApi } from './api/githubApi';
import { FiLoader } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const GithubCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  // Use useRef to prevent React 18 from making duplicate API calls in StrictMode
  const hasFetched = useRef(false);

  useEffect(() => {
    const code = searchParams.get('code');

    if (!code) {
      toast.error("GitHub authentication code not found!");
      navigate('/profile');
      return;
    }

    const processGithubLogin = async () => {
      if (hasFetched.current) return;
      hasFetched.current = true;

      try {
        const result = await githubApi.linkAccount(code);
        toast.success(result.message || `Successfully linked with account: ${result.githubUsername}`);
        
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to link GitHub. Please try again later.';
        toast.error(errorMessage);
      } finally {
        // After processing (whether success or failure), redirect user back to Profile
        window.location.href = '/profile';
      }
    };

    processGithubLogin();
  }, [searchParams, navigate]);

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-gray-50">
      <FiLoader className="animate-spin text-gray-900 mb-4" size={40} />
      <h2 className="text-xl font-bold text-gray-900">Linking with GitHub...</h2>
      <p className="text-sm text-gray-500 mt-2">Please do not close your browser at this time.</p>
    </div>
  );
};