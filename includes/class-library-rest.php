<?php
if ( ! defined('ABSPATH') ) exit;

class LM_REST {

    public function __construct() {
        add_action('rest_api_init', array($this, 'register_routes'));
    }

    public function register_routes() {

        register_rest_route('library/v1', '/books', array(
            array(
                'methods'  => 'GET',
                'callback' => array($this, 'get_books'),
                'permission_callback' => '__return_true'
            ),
            array(
                'methods'  => 'POST',
                'callback' => array($this, 'create_book'),
                'permission_callback' => function() {
                    return current_user_can('edit_posts');
                }
            ),
        ));

        register_rest_route('library/v1', '/books/(?P<id>\d+)', array(
            array(
                'methods'  => 'GET',
                'callback' => array($this, 'get_book'),
                'permission_callback' => '__return_true'
            ),
            array(
                'methods'  => 'PUT',
                'callback' => array($this, 'update_book'),
                'permission_callback' => function() {
                    return current_user_can('edit_posts');
                }
            ),
            array(
                'methods'  => 'DELETE',
                'callback' => array($this, 'delete_book'),
                'permission_callback' => function() {
                    return current_user_can('edit_posts');
                }
            ),
        ));

    }

    private function valid_status($s) {
        return in_array($s, array('available','borrowed','unavailable'), true);
    }

    /* ===== GET /books ===== */
    public function get_books($req) {
        global $wpdb;
        $table = $wpdb->prefix . 'library_books';

        $where = [];
        $params = [];

        if ($req['status']) {
            if (!$this->valid_status($req['status'])) {
                return new WP_REST_Response(['error'=>'invalid status'], 400);
            }
            $where[] = "status = %s";
            $params[] = sanitize_text_field($req['status']);
        }

        if ($req['author']) {
            $where[] = "author = %s";
            $params[] = sanitize_text_field($req['author']);
        }

        if ($req['year']) {
            $where[] = "publication_year = %d";
            $params[] = intval($req['year']);
        }

        $sql = "SELECT * FROM {$table}";
        if (!empty($where)) {
            $sql .= " WHERE " . implode(" AND ", $where);
        }

        $page = max(1, intval($req['page'] ?: 1));
        $per  = max(1, min(100, intval($req['per_page'] ?: 20)));
        $offset = ($page - 1) * $per;

        if (!empty($params)) {
            $sql .= " ORDER BY id DESC LIMIT %d, %d";
            $params[] = $offset;
            $params[] = $per;
            $results = $wpdb->get_results( $wpdb->prepare($sql, $params), ARRAY_A );
        } else {
            $results = $wpdb->get_results(
                $wpdb->prepare($sql . " ORDER BY id DESC LIMIT %d, %d", $offset, $per),
                ARRAY_A
            );
        }

        return new WP_REST_Response(['data'=>$results, 'page'=>$page, 'per_page'=>$per], 200);
    }

    /* ===== GET /books/{id} ===== */
    public function get_book($req) {
        global $wpdb;
        $table = $wpdb->prefix . 'library_books';
        $id = intval($req['id']);

        $row = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$table} WHERE id=%d", $id), ARRAY_A);
        if (!$row) {
            return new WP_REST_Response(['error'=>'Not found'], 404);
        }

        return new WP_REST_Response($row, 200);
    }

    /* ===== POST /books ===== */
    public function create_book($req) {
        global $wpdb;
        $table = $wpdb->prefix . 'library_books';

        $d = $req->get_json_params();

        if (empty($d['title'])) {
            return new WP_REST_Response(['error'=>'title required'], 400);
        }

        $status = $d['status'] ?? 'available';
        if (!$this->valid_status($status)) {
            return new WP_REST_Response(['error'=>'invalid status'], 400);
        }

        $insert = $wpdb->insert(
            $table,
            [
                'title' => sanitize_text_field($d['title'] ?? ''),
                'description' => wp_kses_post($d['description'] ?? ''),
                'author' => sanitize_text_field($d['author'] ?? ''),
                'publication_year' => intval($d['publication_year'] ?? 0),
                'status' => $status,
            ],
            ['%s','%s','%s','%d','%s']
        );

        if (!$insert) {
            return new WP_REST_Response(['error'=>'insert failed: ' . $wpdb->last_error], 500);
        }

        $created = $wpdb->get_row(
            $wpdb->prepare("SELECT * FROM {$table} WHERE id=%d", $wpdb->insert_id),
            ARRAY_A
        );

        return new WP_REST_Response($created, 201);
    }

    /* ===== PUT /books/{id} ===== */
    public function update_book($req) {
        global $wpdb;
        $table = $wpdb->prefix . 'library_books';

        $id = intval($req['id']);
        $d = $req->get_json_params();

        $exists = $wpdb->get_var($wpdb->prepare("SELECT id FROM {$table} WHERE id=%d", $id));
        if (!$exists) return new WP_REST_Response(['error'=>'Not found'], 404);

        $update = [];
        $format = [];

        if (isset($d['title']) && !empty($d['title'])) { 
            $update['title'] = sanitize_text_field($d['title']); 
            $format[] = '%s'; 
        }
        if (isset($d['author'])) { 
            $update['author'] = sanitize_text_field($d['author']); 
            $format[] = '%s'; 
        }
        if (isset($d['description'])) { 
            $update['description'] = wp_kses_post($d['description']); 
            $format[] = '%s'; 
        }
        if (isset($d['publication_year'])) { 
            $update['publication_year'] = intval($d['publication_year']); 
            $format[] = '%d'; 
        }
        if (isset($d['status'])) {
            if (!$this->valid_status($d['status'])) {
                return new WP_REST_Response(['error'=>'invalid status'], 400);
            }
            $update['status'] = sanitize_text_field($d['status']); 
            $format[] = '%s';
        }

        if (empty($update)) {
            return new WP_REST_Response(['message'=>'nothing to update'], 200);
        }

        $result = $wpdb->update($table, $update, ['id'=>$id], $format, ['%d']);
        
        if ($result === false) {
            return new WP_REST_Response(['error'=>'update failed: ' . $wpdb->last_error], 500);
        }

        $updated = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$table} WHERE id=%d", $id), ARRAY_A);
        return new WP_REST_Response($updated, 200);
    }

    /* ===== DELETE /books/{id} ===== */
    public function delete_book($req) {
        global $wpdb;
        $table = $wpdb->prefix . 'library_books';
        $id = intval($req['id']);

        $exists = $wpdb->get_var($wpdb->prepare("SELECT id FROM {$table} WHERE id=%d", $id));
        if (!$exists) return new WP_REST_Response(['error'=>'Not found'], 404);

        $wpdb->delete($table, ['id'=>$id], ['%d']);

        return new WP_REST_Response(null, 204);
    }

}

