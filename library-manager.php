<?php
/**
 * Plugin Name: Library Manager
 * Description: Custom table + REST API + React Admin for managing books.
 * Version: 1.0.0
 * Author: Musfiqur Rahman
 * Text Domain: library-manager
 */

if ( ! defined('ABSPATH') ) exit;

require_once plugin_dir_path(__FILE__) . 'includes/class-library-activator.php';
require_once plugin_dir_path(__FILE__) . 'includes/class-library-deactivator.php';
require_once plugin_dir_path(__FILE__) . 'includes/class-library-admin.php';
require_once plugin_dir_path(__FILE__) . 'includes/class-library-rest.php';

register_activation_hook(__FILE__, array('LM_Activator', 'activate'));
register_deactivation_hook(__FILE__, array('LM_Deactivator', 'deactivate'));

new LM_Admin();
new LM_REST();