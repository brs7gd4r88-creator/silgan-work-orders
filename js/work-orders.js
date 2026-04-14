import { supabase } from './supabase-client.js';

export async function createWorkOrder({ line_number, description, priority, submitted_by }) {
  const { data, error } = await supabase
    .from('work_orders')
    .insert({ line_number, description, priority, submitted_by })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getOpenWorkOrders() {
  const { data, error } = await supabase
    .from('work_orders')
    .select('*')
    .neq('status', 'complete')
    .order('submitted_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function getWorkOrdersByPerson(personName) {
  const { data, error } = await supabase
    .from('work_orders')
    .select('*')
    .or(`accepted_by.eq.${personName},submitted_by.eq.${personName}`)
    .neq('status', 'complete')
    .order('submitted_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function getWorkOrdersForDate(date) {
  const { data, error } = await supabase
    .from('work_orders')
    .select('*')
    .or(`scheduled_date.eq.${date},and(completed_at.gte.${date}T00:00:00,completed_at.lte.${date}T23:59:59)`)
    .order('submitted_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function acceptWorkOrder(id, acceptedBy) {
  const { data, error } = await supabase
    .from('work_orders')
    .update({
      status: 'accepted',
      accepted_by: acceptedBy,
      accepted_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function assignWorkOrder(id, assignedTo, assignedBy) {
  const { data, error } = await supabase
    .from('work_orders')
    .update({
      status: 'accepted',
      accepted_by: assignedTo,
      assigned_by: assignedBy,
      accepted_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function scheduleWorkOrder(id, scheduledDate) {
  const { data, error } = await supabase
    .from('work_orders')
    .update({ scheduled_date: scheduledDate })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function startWorkOrder(id) {
  const { data, error } = await supabase
    .from('work_orders')
    .update({ status: 'in_progress' })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function completeWorkOrder(id) {
  const { data, error } = await supabase
    .from('work_orders')
    .update({
      status: 'complete',
      completed_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

const listeners = [];
let channelSubscribed = false;

export function subscribeToWorkOrders(callback) {
  listeners.push(callback);

  if (!channelSubscribed) {
    channelSubscribed = true;
    supabase
      .channel('work-orders-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'work_orders' }, (payload) => {
        listeners.forEach(fn => fn(payload));
      })
      .subscribe();
  }
}
