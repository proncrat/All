/**
 * Replies in chats: a message with reply_to set is a reply to that message.
 * No foreign key on purpose — if the original is deleted the reply stays and
 * the UI shows "Original message was deleted".
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export function up(knex) {
  return knex.schema.alterTable('messages', (table) => {
    table.integer('reply_to').nullable()
  })
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export function down(knex) {
  return knex.schema.alterTable('messages', (table) => {
    table.dropColumn('reply_to')
  })
}
