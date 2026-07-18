const express = require('express');
const router = express.Router();
const { protect, checkSubscription } = require('../middleware/auth');
const {
  createTeam,
  getUserTeams,
  getTeamById,
  inviteMember,
  acceptInvite,
  removeMember,
  updateMemberRole,
  deleteTeam
} = require('../controllers/team.controller');

router.use(protect);

router.post('/', createTeam);
router.get('/', getUserTeams);
router.get('/:teamId', getTeamById);
router.post('/:teamId/invite', inviteMember);
router.post('/accept-invite/:token', acceptInvite);
router.delete('/:teamId/members/:memberId', removeMember);
router.put('/:teamId/members/:memberId/role', updateMemberRole);
router.delete('/:teamId', deleteTeam);

module.exports = router;