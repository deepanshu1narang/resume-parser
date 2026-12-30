const express = require('express');
const { registerUserController, loginUserController, getProfileDetails, handleSignOut } = require('../controllers/auth.controller');
const {requireAuthMiddleware} = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * @route POST /api/auth/register
 * @description register a new user
 * @access public
 */
router.route("/register").post(registerUserController);

/**
 * @route POST /api/auth/sign_in
 * @description logs in user with email/username (identifier) and password
 * @access public
 */
router.route("/sign_in").post(loginUserController);

/**
 * @route GET /api/auth/profile
 * @description gives profile details
 * @access private
 */
router.route("/profile").get(requireAuthMiddleware,  getProfileDetails);

/**
 * @route POST /api/auth/sign_out
 * @description signs the user out: blacklists the current token and clears the cookie
 * @access public (works even if the token is missing or already expired)
 */
router.route("/sign_out").post(handleSignOut);

module.exports = router;