import { Component, OnInit } from '@angular/core';
import { BlogService } from '../../services/blog.service';
import { BlogPost } from '../../models/blog-post.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  posts: BlogPost[] = [];
  loading = true;
  error = false;

  constructor(private blogService: BlogService) {}

  ngOnInit(): void {
    this.blogService.getPublishedPosts().subscribe({
      next: posts => {
        this.posts = posts;
        this.loading = false;
      },
      error: () => {
        this.error = true;
        this.loading = false;
      }
    });
  }
}
