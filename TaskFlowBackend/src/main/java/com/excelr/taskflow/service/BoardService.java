package com.excelr.taskflow.service;

import com.excelr.taskflow.dto.BoardRequest;
import com.excelr.taskflow.dto.BoardResponse;
import com.excelr.taskflow.entity.Board;
import com.excelr.taskflow.entity.BoardMember;
import com.excelr.taskflow.entity.Role;
import com.excelr.taskflow.entity.User;
import com.excelr.taskflow.repo.BoardMemberRepo;
import com.excelr.taskflow.repo.BoardRepo;
import com.excelr.taskflow.repo.UserRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BoardService {

    private final BoardRepo boardRepo;
    private final BoardMemberRepo boardMemberRepo;
    private final UserRepo userRepo;
    private final ActivityLogService activityLogService;

    public BoardService(BoardRepo boardRepo, BoardMemberRepo boardMemberRepo, UserRepo userRepo,
                         ActivityLogService activityLogService) {
        this.boardRepo = boardRepo;
        this.boardMemberRepo = boardMemberRepo;
        this.userRepo = userRepo;
        this.activityLogService = activityLogService;
    }

    public BoardResponse createBoard(BoardRequest request, String username) {
        User owner = getUserByUsername(username);

        Board board = new Board();
        board.setName(request.getName());
        board.setDescription(request.getDescription());
        board.setOwner(owner);

        Board saved = boardRepo.save(board);

        BoardMember member = new BoardMember(saved, owner, Role.OWNER);
        boardMemberRepo.save(member);

        activityLogService.log(saved, owner, "created the board \"" + saved.getName() + "\"");

        return toResponse(saved);
    }

    public List<BoardResponse> getMyBoards(String username) {
        User user = getUserByUsername(username);
        List<BoardMember> memberships = boardMemberRepo.findByUserId(user.getId());

        return memberships.stream()
                .map(m -> toResponse(m.getBoard()))
                .toList();
    }

    public BoardResponse getBoardById(Long boardId, String username) {
        User user = getUserByUsername(username);
        checkAccess(boardId, user.getId());

        Board board = boardRepo.findById(boardId)
                .orElseThrow(() -> new IllegalArgumentException("Board not found"));

        return toResponse(board);
    }

    public void deleteBoard(Long boardId, String username) {
        User user = getUserByUsername(username);
        Board board = boardRepo.findById(boardId)
                .orElseThrow(() -> new IllegalArgumentException("Board not found"));

        if (!board.getOwner().getId().equals(user.getId())) {
            throw new SecurityException("Only the board owner can delete this board");
        }

        activityLogService.deleteAllForBoard(boardId);
        boardRepo.delete(board);
    }
    public BoardResponse updateBoard(Long boardId,
            BoardRequest request,
            String username) {

		User user = getUserByUsername(username);
		
		Board board = boardRepo.findById(boardId)
		.orElseThrow(() -> new IllegalArgumentException("Board not found"));
		
		if (!board.getOwner().getId().equals(user.getId())) {
		throw new SecurityException("Only owner can edit board");
		}
		
		String oldName = board.getName();
		board.setName(request.getName());
		board.setDescription(request.getDescription());
		
		Board updated = boardRepo.save(board);

		if (!oldName.equals(updated.getName())) {
			activityLogService.log(updated, user, "renamed the board \"" + oldName + "\" to \"" + updated.getName() + "\"");
		} else {
			activityLogService.log(updated, user, "updated the board \"" + updated.getName() + "\"");
		}
		
		return toResponse(updated);
	}

    private User getUserByUsername(String username) {
        return userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private void checkAccess(Long boardId, Long userId) {
        boolean isMember = boardMemberRepo.existsByBoardIdAndUserId(boardId, userId);
        if (!isMember) {
            throw new SecurityException("You do not have access to this board");
        }
    }

    private BoardResponse toResponse(Board board) {
        return new BoardResponse(
                board.getId(),
                board.getName(),
                board.getDescription(),
                board.getOwner().getUsername(),
                board.getCreatedAt()
        );
    }
}