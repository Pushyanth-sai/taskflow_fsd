package com.excelr.taskflow.controller;

import com.excelr.taskflow.dto.SearchResultResponse;
import com.excelr.taskflow.service.SearchService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    private final SearchService searchService;

    public SearchController(SearchService searchService) {
        this.searchService = searchService;
    }

    @GetMapping
    public ResponseEntity<List<SearchResultResponse>> search(@RequestParam("q") String query,
                                                               Authentication authentication) {
        return ResponseEntity.ok(searchService.searchTasks(authentication.getName(), query));
    }
}