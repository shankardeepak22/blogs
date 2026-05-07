import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BlogService } from '../../services/blog.service';
import { BlogPost } from '../../models/blog-post.model';

@Component({
  selector: 'app-content',
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.css']
})
export class ContentComponent implements OnInit {
  post: BlogPost | null = null;
  loading = true;
  error = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private blogService: BlogService
  ) {}

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (!slug) {
      this.router.navigate(['/']);
      return;
    }
    this.blogService.getPostBySlug(slug).subscribe({
      next: post => {
        this.post = post;
        this.loading = false;
      },
      error: err => {
        if (err.status === 404) {
          this.router.navigate(['/']);
        } else {
          this.error = true;
          this.loading = false;
        }
      }
    });
  }
}
