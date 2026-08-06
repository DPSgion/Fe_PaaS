import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiGithub, FiLock, FiGlobe, FiLoader, FiArrowLeft, FiChevronDown, FiCheck, FiSettings, FiChevronUp } from 'react-icons/fi';
import { projectApi, type GithubRepo, type GithubBranch } from './api/projectApi';
import toast from 'react-hot-toast';

export const CreateProject = () => {
    const navigate = useNavigate();

    // =========================================================
    // STATE - STEP 1: REPOSITORY LIST
    // =========================================================
    const [step, setStep] = useState<1 | 2>(1);
    const [repos, setRepos] = useState<GithubRepo[]>([]);
    const [isLoadingRepos, setIsLoadingRepos] = useState(true);
    const [repoSearchQuery, setRepoSearchQuery] = useState('');

    // =========================================================
    // STATE - STEP 2: PROJECT & BRANCH CONFIGURATION
    // =========================================================
    const [selectedRepo, setSelectedRepo] = useState<GithubRepo | null>(null);
    const [projectName, setProjectName] = useState('');

    const [branches, setBranches] = useState<GithubBranch[]>([]);
    const [isLoadingBranches, setIsLoadingBranches] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState('');

    // Manage Searchable Dropdown state
    const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
    const [branchSearchQuery, setBranchSearchQuery] = useState('');
    const dropdownRef = useRef<HTMLDivElement>(null);

    const [showAdvanced, setShowAdvanced] = useState(false);
    const [rootDirectory, setRootDirectory] = useState('');

    const [targetPort, setTargetPort] = useState<string>('');

    const [isDeploying, setIsDeploying] = useState(false);

    // =========================================================
    // EFFECTS & LOGIC
    // =========================================================

    useEffect(() => {
        const fetchRepos = async () => {
            try {
                const data = await projectApi.getMyRepositories();
                setRepos(data);
            } catch (error) {
                console.error("Failed to load repository list", error);
                toast.error("Unable to connect to GitHub. Please check your account integration in Profile.");
            } finally {
                setIsLoadingRepos(false);
            }
        };
        fetchRepos();
    }, []);

    const filteredRepos = useMemo(() => {
        if (!repoSearchQuery.trim()) return repos;
        return repos.filter(repo =>
            repo.full_name.toLowerCase().includes(repoSearchQuery.toLowerCase())
        );
    }, [repos, repoSearchQuery]);

    const filteredBranches = useMemo(() => {
        if (!branchSearchQuery.trim()) return branches;
        return branches.filter(branch =>
            branch.name.toLowerCase().includes(branchSearchQuery.toLowerCase())
        );
    }, [branches, branchSearchQuery]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsBranchDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // =========================================================
    // HANDLERS
    // =========================================================

    const handleSelectRepo = async (repo: GithubRepo) => {
        setSelectedRepo(repo);
        const safeName = repo.name.replace(/[_ ]/g, '-');
        setProjectName(safeName);
        setSelectedBranch(repo.default_branch);
        setStep(2);
        setBranchSearchQuery('');

        const [owner, repoName] = repo.full_name.split('/');

        setIsLoadingBranches(true);
        try {
            const branchData = await projectApi.getRepoBranches(owner, repoName);
            setBranches(branchData);
        } catch (error) {
            console.error("Failed to fetch branches", error);
            toast.error("Failed to load branch list from GitHub.");
        } finally {
            setIsLoadingBranches(false);
        }
    };

    const handleBackToRepos = () => {
        setStep(1);
        setSelectedRepo(null);
        setBranches([]);
    };

    const handleDeploy = async () => {
        if (!selectedRepo || !projectName.trim() || !selectedBranch) return;

        setIsDeploying(true);
        try {
            const payload = {
                projectName: projectName,
                repoFullName: selectedRepo.full_name, // E.g., phuong-devops/cupzone
                branch: selectedBranch, // E.g., main
                targetPort: parseInt(targetPort, 10),
                rootDirectory: rootDirectory.trim() === '' ? null : rootDirectory.trim()
            };

            // Call actual API
            const result: any = await projectApi.importProject(payload);

            // TECHNICAL NOTE:
            // Backend importProject currently only returns the Project entity (with result.id).
            // It has not created an Environment for this Project yet. 
            // Temporarily set envId = 'default' to avoid blank page on Frontend navigation.
            navigate(`/project/${result.id}/env/default`);

        } catch (error: any) {
            console.error("Error creating project", error);
            // Display exact error message (BusinessException 400, 401) returned from Spring Boot
            const errorMessage = error.response?.data?.message || "An error occurred while initializing the project.";
            toast.error(errorMessage);
            setIsDeploying(false);
        }
    };

    // =========================================================
    // RENDER UI
    // =========================================================

    return (
        <div className="max-w-4xl mx-auto pb-12 animate-in fade-in duration-300">
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Let's build something new.</h2>
                <p className="text-gray-500 mt-2">
                    {step === 1 ? 'Select a GitHub repository to get started.' : 'Configure source settings before deployment.'}
                </p>
            </div>

            {/* Remove overflow-hidden on outer container so dropdown renders freely outside */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm relative min-h-[400px]">

                {/* ======================= STEP 1: SELECT REPO ======================= */}
                {step === 1 && (
                    <div className="animate-in slide-in-from-left-4 fade-in duration-300 flex flex-col h-full">
                        {/* Step 1 form header (Rounded top) */}
                        <div className="p-4 border-b border-gray-100 bg-gray-50/50 rounded-t-2xl">
                            <div className="relative">
                                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search repositories..."
                                    value={repoSearchQuery}
                                    onChange={(e) => setRepoSearchQuery(e.target.value)}
                                    disabled={isLoadingRepos}
                                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all disabled:opacity-50"
                                />
                            </div>
                        </div>

                        {/* Repo List (Rounded bottom) */}
                        <div className="flex-1">
                            {isLoadingRepos ? (
                                <div className="flex flex-col items-center justify-center h-[350px] text-gray-400 gap-3 rounded-b-2xl">
                                    <FiLoader className="animate-spin" size={32} />
                                    <p className="text-sm font-medium">Loading repositories from GitHub...</p>
                                </div>
                            ) : filteredRepos.length > 0 ? (
                                <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto rounded-b-2xl">
                                    {filteredRepos.map((repo) => (
                                        <div key={repo.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors group">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 shrink-0 border border-gray-200">
                                                    <FiGithub size={20} />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-semibold text-gray-900">{repo.name}</h3>
                                                        <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${repo.private ? 'text-gray-500 bg-gray-100 border-gray-200' : 'text-blue-600 bg-blue-50 border-blue-100'}`}>
                                                            {repo.private ? <FiLock size={10} /> : <FiGlobe size={10} />}
                                                            {repo.private ? 'Private' : 'Public'}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                                        <p>{repo.full_name}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleSelectRepo(repo)}
                                                className="bg-white border border-gray-300 hover:border-gray-900 hover:bg-gray-900 hover:text-white text-gray-900 px-5 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer"
                                            >
                                                Import
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-[350px] text-gray-500 gap-4 rounded-b-2xl">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center border border-gray-200">
                                        <FiSearch size={24} className="text-gray-400" />
                                    </div>
                                    <div className="text-center">
                                        <h4 className="text-base font-bold text-gray-900">No Repositories Found</h4>
                                        <p className="text-sm mt-1 max-w-sm">No projects matching the search keyword "{repoSearchQuery}".</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ======================= STEP 2: CONFIGURATION & DEPLOY ======================= */}
                {step === 2 && selectedRepo && (
                    <div className="animate-in slide-in-from-right-8 fade-in duration-300 flex flex-col h-full min-h-[400px]">

                        {/* Form header (Rounded top) */}
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-4 bg-gray-50/50 rounded-t-2xl">
                            <button
                                onClick={handleBackToRepos}
                                className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-500 cursor-pointer"
                            >
                                <FiArrowLeft size={20} />
                            </button>
                            <div>
                                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                    <FiGithub /> {selectedRepo.full_name}
                                </h3>
                            </div>
                        </div>

                        {/* Add `relative z-20` to render form body above footer */}
                        <div className="p-8 flex-1 space-y-6 max-w-2xl relative z-20">

                            {/* Project Name Configuration */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-2">Project Name</label>
                                <input
                                    type="text"
                                    value={projectName}
                                    onChange={(e) => setProjectName(e.target.value)}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
                                />
                                <p className="text-xs text-gray-500 mt-2">The project name will be used to generate identifier and internal URL.</p>
                            </div>

                            {/* Target Port Configuration */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-2">Target Port</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="65535"
                                    value={targetPort}
                                    onChange={(e) => setTargetPort(e.target.value)}
                                    placeholder="e.g. 8080, 3000, 80"
                                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-2">The port that your application listens to inside the container.</p>
                            </div>

                            {/* Branch Configuration (Searchable Dropdown) */}
                            <div className="relative" ref={dropdownRef}>
                                <label className="block text-sm font-semibold text-gray-900 mb-2">Production Branch</label>

                                <button
                                    type="button"
                                    onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm flex items-center justify-between hover:bg-gray-50 transition-all font-mono cursor-pointer"
                                >
                                    <span className="flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                        {selectedBranch}
                                    </span>
                                    {isLoadingBranches ? <FiLoader className="animate-spin text-gray-400" /> : <FiChevronDown className="text-gray-400" />}
                                </button>

                                {/* Increase z-index to z-50 and shadow-2xl for dropdown overlay */}
                                {isBranchDropdownOpen && (
                                    <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                                        <div className="p-2 border-b border-gray-100">
                                            <div className="relative">
                                                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                                <input
                                                    type="text"
                                                    placeholder="Search branches..."
                                                    value={branchSearchQuery}
                                                    onChange={(e) => setBranchSearchQuery(e.target.value)}
                                                    className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-transparent rounded-lg text-sm focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                                                    autoFocus
                                                />
                                            </div>
                                        </div>
                                        <div className="max-h-60 overflow-y-auto">
                                            {filteredBranches.length > 0 ? (
                                                <ul className="py-1">
                                                    {filteredBranches.map((branch) => (
                                                        <li
                                                            key={branch.name}
                                                            onClick={() => {
                                                                setSelectedBranch(branch.name);
                                                                setIsBranchDropdownOpen(false);
                                                            }}
                                                            className="px-4 py-2.5 text-sm hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer flex items-center justify-between font-mono transition-colors"
                                                        >
                                                            {branch.name}
                                                            {selectedBranch === branch.name && <FiCheck className="text-indigo-600" />}
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <div className="p-4 text-center text-sm text-gray-500">
                                                    No matching branches found.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* ADVANCED SETTINGS INTERFACE */}
                            <div className="mt-8 border-t border-gray-200 pt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowAdvanced(!showAdvanced)}
                                    className="flex items-center gap-2 text-sm font-bold text-gray-700 hover:text-indigo-600 transition-colors cursor-pointer"
                                >
                                    <FiSettings size={16} />
                                    Advanced Settings
                                    {showAdvanced ? <FiChevronUp className="ml-1" /> : <FiChevronDown className="ml-1" />}
                                </button>

                                {showAdvanced && (
                                    <div className="mt-4 p-5 bg-gray-50 border border-gray-200 rounded-xl animate-in slide-in-from-top-2 duration-200 relative z-10">
                                        <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                                            Root Directory
                                        </label>
                                        <div className="flex rounded-xl shadow-sm">
                                            <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-gray-300 bg-gray-200 text-gray-600 sm:text-sm font-mono font-bold">
                                                ./
                                            </span>
                                            <input
                                                type="text"
                                                placeholder="e.g. backend/src (Leave blank if root directory)"
                                                value={rootDirectory}
                                                // Prevent leading "/" or ".." input directly from UI
                                                onChange={(e) => {
                                                    let val = e.target.value;
                                                    if (val.startsWith('/')) val = val.substring(1);
                                                    val = val.replace(/\.\./g, '');
                                                    setRootDirectory(val);
                                                }}
                                                className="flex-1 min-w-0 block w-full px-4 py-2.5 rounded-none rounded-r-xl bg-white border border-gray-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2.5">
                                            Directory containing source code and <code className="bg-gray-200 px-1 py-0.5 rounded text-gray-700">Dockerfile</code>. Defaults to the repository root directory.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer (Rounded bottom with lower z-index than form body) */}
                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end rounded-b-2xl relative z-10">
                            <button
                                onClick={handleDeploy}
                                disabled={isDeploying || !projectName.trim() || !selectedBranch || !targetPort}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
                            >
                                {isDeploying ? (
                                    <>
                                        <FiLoader className="animate-spin" /> Importing...
                                    </>
                                ) : (
                                    'Import'
                                )}
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};