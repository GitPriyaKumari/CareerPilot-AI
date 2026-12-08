
package com.priya.careerpilotbackend.security.jwt;

import com.priya.careerpilotbackend.security.service.CustomUserDetailsService;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

        private final JwtService jwtService;
        private final CustomUserDetailsService userDetailsService;

        @Override
        protected void doFilterInternal(
                        HttpServletRequest request,
                        HttpServletResponse response,
                        FilterChain filterChain) throws ServletException, IOException {

                String authHeader = request.getHeader("Authorization");

                System.out.println("JWT FILTER: " + request.getMethod()
                                + " " + request.getRequestURI());

                System.out.println("JWT HEADER PRESENT: " + (authHeader != null));

                if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                        System.out.println("JWT FILTER: No Bearer token found.");
                        filterChain.doFilter(request, response);
                        return;
                }

                String token = authHeader.substring(7);

                try {
                        String email = jwtService.extractUsername(token);

                        System.out.println("JWT EMAIL EXTRACTED: " + email);

                        if (email != null &&
                                        SecurityContextHolder.getContext().getAuthentication() == null) {

                                UserDetails userDetails = userDetailsService.loadUserByUsername(email);

                                if (jwtService.isTokenValid(token, userDetails.getUsername())) {

                                        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                                                        userDetails,
                                                        null,
                                                        userDetails.getAuthorities());

                                        authentication.setDetails(
                                                        new WebAuthenticationDetailsSource()
                                                                        .buildDetails(request));

                                        SecurityContextHolder.getContext()
                                                        .setAuthentication(authentication);

                                        System.out.println("JWT AUTHENTICATION SUCCESSFUL");

                                } else {
                                        System.out.println("JWT TOKEN INVALID");
                                }
                        }

                } catch (Exception e) {

                        System.err.println("JWT FILTER ERROR: "
                                        + e.getClass().getSimpleName()
                                        + " - " + e.getMessage());

                        SecurityContextHolder.clearContext();

                        response.sendError(
                                        HttpServletResponse.SC_UNAUTHORIZED,
                                        "Invalid or expired access token");

                        return;
                }

                filterChain.doFilter(request, response);
        }
}
