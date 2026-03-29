import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { User, StaffProfile, TenantProfile, RenovationInvestor, Vendor, FieldAgentProfile, ContractorProfile, CaretakerProfile } from '../../types';
import Icon from '../Icon';
import { hashPassword } from '../../utils/security';
import { supabase } from '../../utils/supabaseClient';

// Unified User Type for UI Display
interface UnifiedUser {
    id: string;
    name: string;
    username?: string;
    email: string;
    phone: string;
    role: string;
    status: string;
    type: 'Staff' | 'Landlord' | 'Tenant' | 'Investor' | 'Vendor' | 'Field Agent' | 'Contractor' | 'Caretaker';
    fullObject: StaffProfile | User | TenantProfile | RenovationInvestor | Vendor | FieldAgentProfile | ContractorProfile | CaretakerProfile;
}

// Category Configuration
interface UserCategory {
    id: string;
    title: string;
    roles: string[]; // Roles that belong to this category
    color: string;
    icon: string;
}

const ResetPasswordModal: React.FC<{ user: UnifiedUser; onClose: () => void; onSave: (plainPassword: string, passwordHash: string) => void }> = ({ user, onClose, onSave }) => {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPassword || !confirmPassword) return alert("Please fill all fields.");
        if (newPassword !== confirmPassword) return alert("Passwords do not match.");

        setIsSaving(true);
        const hash = await hashPassword(newPassword);
        onSave(newPassword, hash);
        setIsSaving(false);
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[1600] p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-800">Reset Password</h3>
                    <button onClick={onClose}><Icon name="close" className="w-5 h-5 text-gray-400" /></button>
                </div>
                <p className="text-sm text-gray-600 mb-4">Set a new password for <strong>{user.name}</strong> ({user.username || 'No Username'}).</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">New Password</label>
                        <input 
                            type="password"
                            value={newPassword} 
                            onChange={e => setNewPassword(e.target.value)} 
                            className="w-full p-2 border rounded focus:ring-2 focus:ring-primary/20 outline-none"
                            placeholder="Enter new password"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Confirm Password</label>
                        <input 
                            type="password"
                            value={confirmPassword} 
                            onChange={e => setConfirmPassword(e.target.value)} 
                            className="w-full p-2 border rounded focus:ring-2 focus:ring-primary/20 outline-none"
                            placeholder="Confirm new password"
                            required
                        />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded font-medium hover:bg-gray-200">Cancel</button>
                        <button type="submit" disabled={isSaving} className="px-4 py-2 bg-red-600 text-white rounded font-bold hover:bg-red-700 disabled:opacity-50">
                            {isSaving ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const UserForm: React.FC<{ 
    existingUser?: UnifiedUser; 
    category: UserCategory;
    onClose: () => void; 
    onSave: (data: any) => void;
    availableRoles: string[];
    properties: any[];
    referralOptions: any[];
}> = ({ existingUser, category, onClose, onSave, availableRoles, properties, referralOptions }) => {
    const [formData, setFormData] = useState<any>({
        name: existingUser?.name || '',
        username: existingUser?.username || '',
        email: existingUser?.email || '',
        phone: existingUser?.phone || '',
        idNumber: (existingUser?.fullObject as any)?.idNumber || '',
        kraPin: (existingUser?.fullObject as any)?.kraPin || '',
        // Default the role to the selected category (prevents accidental routing to the wrong portal)
        role: existingUser?.role || category.roles?.[0] || availableRoles[0] || 'Tenant',
        status: existingUser?.status || 'Active',
        // Requirement: default password for newly created users is 123456
        password: existingUser ? '' : '123456',
        
        // Extended Fields
        assignedPropertyId: (existingUser?.fullObject as StaffProfile)?.assignedPropertyId || 
                            (existingUser?.fullObject as FieldAgentProfile)?.assigned_properties?.[0] || 
                            (existingUser?.fullObject as CaretakerProfile)?.assigned_properties?.[0] || 
                            '',
        referrerId: (existingUser?.fullObject as RenovationInvestor)?.referrerId || '',
        referrerType: (existingUser?.fullObject as RenovationInvestor)?.referrerType || 'Agent',
        specialty: (existingUser?.fullObject as Vendor)?.specialty || (existingUser?.fullObject as ContractorProfile)?.specialty || ''
    });
    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.email) return;

        setIsSaving(true);
        let passwordHash = undefined;
        if (!existingUser && formData.password) {
            passwordHash = await hashPassword(formData.password);
        }

        onSave({ ...formData, passwordHash, plainPassword: formData.password });
        setIsSaving(false);
    };

    const isCaretaker = formData.role === 'Caretaker' || category.id === 'caretakers';
    const isInvestor = category.id === 'investors' || formData.role === 'Investor';
    const isContractor = formData.role === 'Contractor' || category.id === 'contractors';
    const isAffiliate = formData.role === 'Affiliate' || category.id === 'affiliates';
    const isFieldAgent = formData.role === 'Field Agent' || category.id === 'field-agents';

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[1500] p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg border border-gray-200 overflow-y-auto max-h-[90vh]" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">{existingUser ? 'Edit User' : `Add New ${category.title.slice(0, -1)}`}</h2>
                    <button onClick={onClose}><Icon name="close" className="w-5 h-5 text-gray-400" /></button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name *</label>
                            <input name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" className="w-full p-2 border rounded focus:ring-1 focus:ring-primary outline-none" required />
                        </div>
                        
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Username</label>
                            <input name="username" value={formData.username} onChange={handleChange} placeholder="jdoe" className="w-full p-2 border rounded focus:ring-1 focus:ring-primary outline-none" />
                        </div>
                        
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone</label>
                            <input name="phone" value={formData.phone} onChange={handleChange} placeholder="07..." className="w-full p-2 border rounded focus:ring-1 focus:ring-primary outline-none" required />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email *</label>
                            <input name="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" className="w-full p-2 border rounded focus:ring-1 focus:ring-primary outline-none" required type="email" />
                        </div>
                        
                        {/* Specific Fields per Category */}
                        {(isCaretaker || isFieldAgent) && (
                             <div className="col-span-2 bg-orange-50 p-3 rounded border border-orange-100">
                                <label className="block text-xs font-bold text-orange-800 uppercase mb-1">Assigned Property</label>
                                <select 
                                    name="assignedPropertyId" 
                                    value={formData.assignedPropertyId} 
                                    onChange={handleChange} 
                                    className="w-full p-2 border rounded bg-white focus:ring-1 focus:ring-orange-500 outline-none"
                                >
                                    <option value="">-- Select Property --</option>
                                    {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                                <p className="text-[10px] text-orange-600 mt-1">{isCaretaker ? 'Caretaker will manage tickets for this property.' : 'Field Agent will be assigned to this property.'}</p>
                            </div>
                        )}

                        {isInvestor && (
                             <div className="col-span-2 bg-yellow-50 p-3 rounded border border-yellow-100">
                                <label className="block text-xs font-bold text-yellow-800 uppercase mb-1">Referral / Attachment</label>
                                <div className="grid grid-cols-2 gap-2 mb-2">
                                     <select name="referrerType" value={formData.referrerType} onChange={handleChange} className="p-2 border rounded bg-white focus:ring-1 focus:ring-yellow-500 outline-none">
                                        <option value="Agent">Agent</option>
                                        <option value="Online">Online</option>
                                        <option value="Word of Mouth">Word of Mouth</option>
                                    </select>
                                    <input name="referrerId" value={formData.referrerId} onChange={handleChange} placeholder="Referrer ID or Name" className="w-full p-2 border rounded focus:ring-1 focus:ring-yellow-500 outline-none" />
                                </div>
                                <p className="text-[10px] text-yellow-600 mt-1">Details about how this investor was referred or attached.</p>
                            </div>
                        )}

                        {isContractor && (
                            <div className="col-span-2 bg-blue-50 p-3 rounded border border-blue-100">
                                <label className="block text-xs font-bold text-blue-800 uppercase mb-1">Specialty</label>
                                <input name="specialty" value={formData.specialty} onChange={handleChange} placeholder="e.g., Plumber, Electrician" className="w-full p-2 border rounded focus:ring-1 focus:ring-blue-500 outline-none" />
                                <p className="text-[10px] text-blue-600 mt-1">The primary skill or service this contractor provides.</p>
                            </div>
                        )}

                        {isAffiliate && (
                            <div className="col-span-2 bg-green-50 p-3 rounded border border-green-100">
                                <label className="block text-xs font-bold text-green-800 uppercase mb-1">Referral Configuration</label>
                                <div className="grid grid-cols-2 gap-2 mb-2">
                                    <select name="referralConfig.rateType" value={formData.referralConfig?.rateType || '%'} onChange={handleChange} className="p-2 border rounded bg-white focus:ring-1 focus:ring-green-500 outline-none">
                                        <option value="%">%</option>
                                        <option value="KES">KES</option>
                                    </select>
                                    <input name="referralConfig.rateValue" type="number" value={formData.referralConfig?.rateValue || ''} onChange={handleChange} placeholder="Rate Value" className="w-full p-2 border rounded focus:ring-1 focus:ring-green-500 outline-none" />
                                </div>
                                <p className="text-[10px] text-green-600 mt-1">Commission structure for this affiliate.</p>
                            </div>
                        )}

                        {/* Common Fields */}
                        <div className="col-span-2">
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Role *</label>
                            <select name="role" value={formData.role} onChange={handleChange} className="w-full p-2 border rounded focus:ring-1 focus:ring-primary outline-none" required>
                                {availableRoles.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>

                        <div className="col-span-2">
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status *</label>
                            <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 border rounded focus:ring-1 focus:ring-primary outline-none" required>
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                                <option value="Suspended">Suspended</option>
                                {formData.role === 'Tenant' && <option value="Pending">Pending</option>}
                            </select>
                        </div>

                        {!existingUser && (
                            <div className="col-span-2">
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Password *</label>
                                <input name="password" type="password" value={formData.password} onChange={handleChange} placeholder="Default: 123456" className="w-full p-2 border rounded focus:ring-1 focus:ring-primary outline-none" required />
                            </div>
                        )}
                    </div>
                    
                    <div className="flex justify-end gap-2 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded font-medium hover:bg-gray-200">Cancel</button>
                        <button type="submit" disabled={isSaving} className="px-4 py-2 bg-primary text-white rounded font-bold hover:bg-primary-dark disabled:opacity-50">
                            {isSaving ? 'Saving...' : 'Save User'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Users: React.FC = () => {
    const { users, roles, properties, tenants, staff, landlords, fieldAgents, contractors, caretakers, isDataLoading, checkPermission } = useData();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UnifiedUser | undefined>(undefined);
    const [selectedCategory, setSelectedCategory] = useState<UserCategory | undefined>(undefined);
    const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const userCategories: UserCategory[] = useMemo(() => [
        { id: 'staff', title: 'Staff', roles: ['Super Admin', 'Branch Manager', 'Accountant'], color: 'bg-blue-100', icon: 'users' },
        { id: 'field-agents', title: 'Field Agents', roles: ['Field Agent'], color: 'bg-green-100', icon: 'map-pin' },
        { id: 'caretakers', title: 'Caretakers', roles: ['Caretaker'], color: 'bg-purple-100', icon: 'home' },
        { id: 'tenants', title: 'Tenants', roles: ['Tenant'], color: 'bg-indigo-100', icon: 'user' },
        { id: 'landlords', title: 'Landlords', roles: ['Landlord'], color: 'bg-yellow-100', icon: 'building' },
        { id: 'contractors', title: 'Contractors', roles: ['Contractor'], color: 'bg-red-100', icon: 'wrench' },
        { id: 'investors', title: 'Investors', roles: ['Investor'], color: 'bg-pink-100', icon: 'trending-up' },
        { id: 'affiliates', title: 'Affiliates', roles: ['Affiliate'], color: 'bg-teal-100', icon: 'share-2' },
    ], []);

    const availableRoles = useMemo(() => roles.map(r => r.name), [roles]);

    const unifiedUsers: UnifiedUser[] = useMemo(() => {
        const allUsers: UnifiedUser[] = [];

        // Add Staff
        staff.forEach(s => allUsers.push({
            id: s.id,
            name: s.name,
            username: s.username,
            email: s.email,
            phone: s.phone,
            role: s.role,
            status: s.status,
            type: 'Staff',
            fullObject: s
        }));

        // Add Field Agents
        fieldAgents.forEach(fa => allUsers.push({
            id: fa.id,
            name: fa.name,
            username: fa.name.toLowerCase().replace(/\s/g, ''), // Simple username generation
            email: fa.email,
            phone: fa.phone || '',
            role: 'Field Agent',
            status: fa.status,
            type: 'Field Agent',
            fullObject: fa
        }));

        // Add Contractors
        contractors.forEach(c => allUsers.push({
            id: c.id,
            name: c.name,
            username: c.name.toLowerCase().replace(/\s/g, ''), // Simple username generation
            email: c.email,
            phone: c.phone || '',
            role: 'Contractor',
            status: c.status,
            type: 'Contractor',
            fullObject: c
        }));

        // Add Caretakers
        caretakers.forEach(ct => allUsers.push({
            id: ct.id,
            name: ct.name,
            username: ct.name.toLowerCase().replace(/\s/g, ''), // Simple username generation
            email: ct.email,
            phone: ct.phone || '',
            role: 'Caretaker',
            status: ct.status,
            type: 'Caretaker',
            fullObject: ct
        }));

        // Add Tenants
        tenants.forEach(t => allUsers.push({
            id: t.id,
            name: t.name,
            username: t.username,
            email: t.email,
            phone: t.phone,
            role: 'Tenant',
            status: t.status,
            type: 'Tenant',
            fullObject: t
        }));

        // Add Landlords
        landlords.forEach(l => allUsers.push({
            id: l.id,
            name: l.name,
            username: l.username,
            email: l.email,
            phone: l.phone,
            role: 'Landlord',
            status: l.status,
            type: 'Landlord',
            fullObject: l
        }));

        // TODO: Add Investors and Affiliates once their data structures are defined

        return allUsers;
    }, [tenants, staff, landlords, fieldAgents, contractors, caretakers]);

    const filteredUsers = useMemo(() => {
        let filtered = unifiedUsers;

        if (searchTerm) {
            filtered = filtered.filter(user =>
                user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.phone.includes(searchTerm)
            );
        }

        if (filterRole !== 'All') {
            filtered = filtered.filter(user => user.role === filterRole);
        }

        if (filterStatus !== 'All') {
            filtered = filtered.filter(user => user.status === filterStatus);
        }

        return filtered;
    }, [unifiedUsers, searchTerm, filterRole, filterStatus]);

    const handleAddUserClick = (category: UserCategory) => {
        setEditingUser(undefined);
        setSelectedCategory(category);
        setIsFormOpen(true);
    };

    const handleEditUserClick = (user: UnifiedUser) => {
        setEditingUser(user);
        // Determine category based on user role
        const category = userCategories.find(cat => cat.roles.includes(user.role));
        setSelectedCategory(category);
        setIsFormOpen(true);
    };

    const handleSaveUser = async (data: any) => {
        setIsFormOpen(false);
        setFeedbackMessage(null);

        try {
            // Check for phone number uniqueness
            const { data: uniquePhone, error: phoneError } = await supabase.rpc('check_phone_unique', { phone_number: data.phone });
            if (phoneError) throw phoneError;
            if (!uniquePhone && (!existingUser || existingUser.phone !== data.phone)) {
                throw new Error('Phone number already exists. Please use a unique phone number.');
            }

            if (editingUser) {
                // Update existing user
                // This part needs to be more sophisticated to update specific tables
                // For now, we'll just update the profile and user_roles
                const { error: profileError } = await supabase
                    .from('profiles')
                    .update({
                        name: data.name,
                        email: data.email,
                        phone: data.phone,
                        id_number: data.idNumber,
                        kra_pin: data.kraPin,
                        branch: data.branch,
                    })
                    .eq('id', editingUser.id);
                if (profileError) throw profileError;

                const { error: roleError } = await supabase
                    .from('user_roles')
                    .update({ role: data.role })
                    .eq('user_id', editingUser.id);
                if (roleError) throw roleError;

                // Update specific profile tables
                if (data.role === 'Field Agent') {
                    const { error } = await supabase.from('field_agents').update({ assigned_properties: data.assignedPropertyId ? [data.assignedPropertyId] : [] }).eq('id', editingUser.id);
                    if (error) throw error;
                } else if (data.role === 'Caretaker') {
                    const { error } = await supabase.from('caretakers').update({ assigned_properties: data.assignedPropertyId ? [data.assignedPropertyId] : [] }).eq('id', editingUser.id);
                    if (error) throw error;
                } else if (data.role === 'Contractor') {
                    const { error } = await supabase.from('contractors').update({ specialty: data.specialty }).eq('id', editingUser.id);
                    if (error) throw error;
                } else if (data.role === 'Tenant') {
                    const { error } = await supabase.from('tenants').update({ status: data.status }).eq('id', editingUser.id);
                    if (error) throw error;
                } else if (data.role === 'Landlord') {
                    const { error } = await supabase.from('landlords').update({ status: data.status }).eq('id', editingUser.id);
                    if (error) throw error;
                } else if (['Super Admin', 'Branch Manager', 'Accountant'].includes(data.role)) {
                    const { error } = await supabase.from('staff_profiles').update({ branch: data.branch, status: data.status }).eq('id', editingUser.id);
                    if (error) throw error;
                }

                setFeedbackMessage({ type: 'success', message: 'User updated successfully!' });
            } else {
                // Create new user using the RPC
                const { data: newUserId, error } = await supabase.rpc('admin_create_auth_user', {
                    email: data.email,
                    password: data.plainPassword,
                    user_role: data.role,
                    user_name: data.name,
                    user_phone: data.phone,
                    user_id_number: data.idNumber,
                    user_kra_pin: data.kraPin,
                    user_branch: data.branch
                });

                if (error) throw error;
                setFeedbackMessage({ type: 'success', message: `User ${data.name} created successfully with ID: ${newUserId}` });
            }
            // Refresh data context after save
            // This would ideally trigger a re-fetch of all relevant user lists
            // For now, we'll rely on the useSupabaseBackedState to eventually update

        } catch (error: any) {
            console.error('Error saving user:', error);
            setFeedbackMessage({ type: 'error', message: error.message || 'Failed to save user.' });
        }
    };

    const handleResetPassword = async (user: UnifiedUser, plainPassword: string, passwordHash: string) => {
        setIsResetPasswordModalOpen(false);
        setFeedbackMessage(null);
        try {
            // Supabase Admin API to update user password (requires service role key, or a secure edge function)
            // For now, we'll simulate success or show a message that this needs admin intervention
            // In a real app, you'd call an Edge Function that uses the service_role key
            const { data: { user: updatedUser }, error } = await supabase.auth.admin.updateUserById(
                user.id,
                { password: plainPassword }
            );

            if (error) throw error;
            setFeedbackMessage({ type: 'success', message: `Password for ${user.name} reset successfully!` });
        } catch (error: any) {
            console.error('Error resetting password:', error);
            setFeedbackMessage({ type: 'error', message: error.message || 'Failed to reset password.' });
        }
    };

    if (isDataLoading) {
        return <div className="text-center p-8">Loading users...</div>;
    }

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">User Management</h1>

            {feedbackMessage && (
                <div className={`p-3 mb-4 rounded-md text-white ${feedbackMessage.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
                    {feedbackMessage.message}
                </div>
            )}

            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-700">User Categories</h2>
                    {checkPermission('create', 'users') && (
                        <div className="relative group">
                            <button className="bg-primary text-white px-4 py-2 rounded-md font-medium flex items-center space-x-2">
                                <Icon name="plus" className="w-5 h-5" />
                                <span>Add New User</span>
                            </button>
                            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                                {userCategories.map(category => (
                                    <button 
                                        key={category.id} 
                                        onClick={() => handleAddUserClick(category)}
                                        className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                                    >
                                        Add {category.title.slice(0, -1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {userCategories.map(category => (
                        <div key={category.id} className={`${category.color} p-4 rounded-lg flex items-center space-x-3`}>
                            <Icon name={category.icon} className="w-8 h-8 text-gray-700" />
                            <div>
                                <h3 className="font-semibold text-gray-800">{category.title}</h3>
                                <p className="text-sm text-gray-600">{unifiedUsers.filter(u => category.roles.includes(u.role)).length} Users</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-700 mb-4">All Users</h2>
                <div className="flex flex-col sm:flex-row justify-between mb-4 space-y-3 sm:space-y-0 sm:space-x-4">
                    <input
                        type="text"
                        placeholder="Search by name, email, or phone..."
                        className="p-2 border rounded-md w-full sm:w-1/3"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <select
                        className="p-2 border rounded-md w-full sm:w-1/4"
                        value={filterRole}
                        onChange={e => setFilterRole(e.target.value)}
                    >
                        <option value="All">All Roles</option>
                        {availableRoles.map(role => <option key={role} value={role}>{role}</option>)}
                    </select>
                    <select
                        className="p-2 border rounded-md w-full sm:w-1/4"
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Suspended">Suspended</option>
                        <option value="Pending">Pending</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white">
                        <thead>
                            <tr className="w-full bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase border-b border-gray-200">
                                <th className="py-3 px-4">Name</th>
                                <th className="py-3 px-4">Email</th>
                                <th className="py-3 px-4">Phone</th>
                                <th className="py-3 px-4">Role</th>
                                <th className="py-3 px-4">Status</th>
                                <th className="py-3 px-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-4 text-gray-500">No users found.</td>
                                </tr>
                            ) : (
                                filteredUsers.map(user => (
                                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="py-3 px-4 text-sm text-gray-800 font-medium">{user.name}</td>
                                        <td className="py-3 px-4 text-sm text-gray-600">{user.email}</td>
                                        <td className="py-3 px-4 text-sm text-gray-600">{user.phone}</td>
                                        <td className="py-3 px-4 text-sm text-gray-600">{user.role}</td>
                                        <td className="py-3 px-4 text-sm">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.status === 'Active' ? 'bg-green-100 text-green-800' : user.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                                {user.status}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-right text-sm">
                                            {checkPermission('update', 'users') && (
                                                <button onClick={() => handleEditUserClick(user)} className="text-primary hover:text-primary-dark mr-3">Edit</button>
                                            )}
                                            {checkPermission('update', 'users') && (
                                                <button onClick={() => {
                                                    setEditingUser(user);
                                                    setIsResetPasswordModalOpen(true);
                                                }} className="text-orange-500 hover:text-orange-700">Reset Password</button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isFormOpen && selectedCategory && (
                <UserForm 
                    category={selectedCategory}
                    onClose={() => setIsFormOpen(false)}
                    onSave={handleSaveUser}
                    existingUser={editingUser}
                    availableRoles={availableRoles}
                    properties={properties}
                    referralOptions={[]}
                />
            )}

            {isResetPasswordModalOpen && editingUser && (
                <ResetPasswordModal
                    user={editingUser}
                    onClose={() => setIsResetPasswordModalOpen(false)}
                    onSave={handleResetPassword}
                />
            )}
        </div>
    );
};

export default Users;
