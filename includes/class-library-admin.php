<?php
if ( ! defined('ABSPATH') ) exit;

class LM_Admin {

    public function __construct() {
        add_action( 'admin_menu', array($this, 'register_menu') );
        add_action( 'admin_enqueue_scripts', array($this, 'enqueue_assets') );
    }

    public function register_menu() {
        add_menu_page(
            __('Library Manager', 'library-manager'),
            __('Library Manager', 'library-manager'),
            'edit_posts',
            'library-manager',
            array($this, 'admin_page_html'),
            'dashicons-book',
            6
        );
    }

    public function admin_page_html() {
        ?>
        <div id="lm-root" style="padding:20px;">
            <h1><?php echo esc_html__('Library Manager', 'library-manager'); ?></h1>
            <div id="lm-app"></div>
        </div>
        <?php
    }

    public function enqueue_assets($hook) {
        if ( $hook !== 'toplevel_page_library-manager' ) return;

        $base = plugin_dir_url(__FILE__) . '../admin/build/';

        // JS file
        $js_file = plugin_dir_path(__FILE__) . '../admin/build/static/js/index.js';
        if (file_exists($js_file)) {
            wp_enqueue_script(
                'lm-admin-app',
                $base . 'static/js/index.js',
                array('wp-element'),
                filemtime($js_file),
                true
            );

            // Localize AFTER enqueuing the script
            wp_localize_script('lm-admin-app', 'lmSettings', array(
                'restUrl' => esc_url_raw(rest_url('library/v1')),
                'nonce' => wp_create_nonce('wp_rest')
            ));
        }

        // CSS file (if it exists)
        $css_files = glob(plugin_dir_path(__FILE__) . '../admin/build/static/css/*.css');
        if (!empty($css_files)) {
            $css_file = $css_files[0];
            wp_enqueue_style(
                'lm-admin-style',
                $base . 'static/css/' . basename($css_file),
                array(),
                filemtime($css_file)
            );
        }
    }

}
