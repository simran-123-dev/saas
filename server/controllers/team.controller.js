const Team = require('../models/Team.model');
const User = require('../models/User.model');
const NotificationService = require('../services/notification.service');
const crypto = require('crypto');

// Create team
const createTeam = async (req, res) => {
  try {
    const { name } = req.body;

    const existingTeam = await Team.findOne({ 
      name: name.toLowerCase(),
      owner: req.user._id 
    });

    if (existingTeam) {
      return res.status(400).json({
        success: false,
        message: 'Team already exists'
      });
    }

    const team = new Team({
      name,
      owner: req.user._id,
      members: [{
        user: req.user._id,
        role: 'admin',
        permissions: ['manage', 'view', 'edit', 'delete']
      }]
    });

    await team.save();

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: { team }
    });
  } catch (error) {
    console.error('Create team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create team'
    });
  }
};

// Get user teams
const getUserTeams = async (req, res) => {
  try {
    const teams = await Team.find({
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id }
      ]
    }).populate('members.user', 'name email avatar');

    res.json({
      success: true,
      data: { teams }
    });
  } catch (error) {
    console.error('Get teams error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get teams'
    });
  }
};

// Get team by ID
const getTeamById = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await Team.findOne({
      _id: teamId,
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id }
      ]
    }).populate('members.user', 'name email avatar');

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Check user's role in team
    const member = team.members.find(m => m.user._id.toString() === req.user._id.toString());
    const userRole = member ? member.role : 'viewer';

    res.json({
      success: true,
      data: { team, userRole }
    });
  } catch (error) {
    console.error('Get team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get team'
    });
  }
};

// Invite member
const inviteMember = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { email, role = 'member' } = req.body;

    const team = await Team.findOne({
      _id: teamId,
      owner: req.user._id
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found or you are not the owner'
      });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if already a member
    const existingMember = team.members.find(m => 
      m.user.toString() === user._id.toString()
    );

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: 'User is already a member'
      });
    }

    // Create invite token
    const inviteToken = crypto.randomBytes(32).toString('hex');
    
    team.inviteTokens.push({
      email,
      token: inviteToken,
      role,
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    });

    await team.save();

    // Send notification to invited user
    await NotificationService.create(user._id, {
      title: 'Team Invitation',
      message: `You have been invited to join ${team.name} as ${role}`,
      type: 'info',
      category: 'team',
      priority: 'high',
      actionUrl: `${process.env.CLIENT_URL}/teams/accept-invite?token=${inviteToken}`
    });

    res.json({
      success: true,
      message: 'Invitation sent successfully'
    });
  } catch (error) {
    console.error('Invite member error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to invite member'
    });
  }
};

// Accept invite
const acceptInvite = async (req, res) => {
  try {
    const { token } = req.params;

    const team = await Team.findOne({
      'inviteTokens.token': token,
      'inviteTokens.expires': { $gt: new Date() }
    });

    if (!team) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired invitation token'
      });
    }

    const invite = team.inviteTokens.find(t => t.token === token);
    
    // Check if already a member
    const existingMember = team.members.find(m => 
      m.user.toString() === req.user._id.toString()
    );

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: 'Already a member'
      });
    }

    // Add member
    team.members.push({
      user: req.user._id,
      role: invite.role,
      permissions: ['view'],
      joinedAt: new Date(),
      invitedBy: req.user._id
    });

    // Remove invite token
    team.inviteTokens = team.inviteTokens.filter(t => t.token !== token);
    await team.save();

    res.json({
      success: true,
      message: 'Invitation accepted successfully'
    });
  } catch (error) {
    console.error('Accept invite error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept invitation'
    });
  }
};

// Remove member
const removeMember = async (req, res) => {
  try {
    const { teamId, memberId } = req.params;

    const team = await Team.findOne({
      _id: teamId,
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id, 'members.role': 'admin' }
      ]
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found or insufficient permissions'
      });
    }

    // Cannot remove owner
    if (team.owner.toString() === memberId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove team owner'
      });
    }

    team.members = team.members.filter(m => 
      m.user.toString() !== memberId
    );

    await team.save();

    res.json({
      success: true,
      message: 'Member removed successfully'
    });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove member'
    });
  }
};

// Update member role
const updateMemberRole = async (req, res) => {
  try {
    const { teamId, memberId } = req.params;
    const { role, permissions } = req.body;

    const team = await Team.findOne({
      _id: teamId,
      owner: req.user._id
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found or you are not the owner'
      });
    }

    const member = team.members.find(m => 
      m.user.toString() === memberId
    );

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    if (role) member.role = role;
    if (permissions) member.permissions = permissions;
    
    await team.save();

    res.json({
      success: true,
      message: 'Member role updated successfully'
    });
  } catch (error) {
    console.error('Update member role error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update member role'
    });
  }
};

// Delete team
const deleteTeam = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await Team.findOne({
      _id: teamId,
      owner: req.user._id
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found or you are not the owner'
      });
    }

    await team.deleteOne();

    res.json({
      success: true,
      message: 'Team deleted successfully'
    });
  } catch (error) {
    console.error('Delete team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete team'
    });
  }
};

module.exports = {
  createTeam,
  getUserTeams,
  getTeamById,
  inviteMember,
  acceptInvite,
  removeMember,
  updateMemberRole,
  deleteTeam
};