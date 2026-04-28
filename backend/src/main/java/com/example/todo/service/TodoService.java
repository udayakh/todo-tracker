package com.example.todo.service;

import com.example.todo.model.Todo;
import com.example.todo.repository.TodoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class TodoService {

    private final TodoRepository repository;

    public TodoService(TodoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Todo> getAll() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public Optional<Todo> getById(Long id) {
        return repository.findById(id);
    }

    public Todo create(Todo todo) {
        todo.setId(null);
        return repository.save(todo);
    }

    public Optional<Todo> update(Long id, Todo updates) {
        return repository.findById(id).map(existing -> {
            if (updates.getTitle() != null) {
                existing.setTitle(updates.getTitle());
            }
            existing.setDescription(updates.getDescription());
            existing.setCompleted(updates.isCompleted());
            return repository.save(existing);
        });
    }

    public boolean delete(Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return true;
        }
        return false;
    }

    public long deleteCompleted() {
        List<Todo> completed = repository.findByCompletedOrderByCreatedAtDesc(true);
        repository.deleteAll(completed);
        return completed.size();
    }
}
