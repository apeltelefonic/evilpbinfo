#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d",&n);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);scanf("%d",&m);std::vector<long long>b(m);for(auto&x:b)scanf("%lld",&x);
int i=0,j=0;bool any=false;long long last=0;while(i<n||j<m){long long x;if(j>=m||(i<n&&a[i]<=b[j]))x=a[i++];else x=b[j++];if(!any||x!=last){printf("%lld ",x);last=x;any=true;}}puts("");}
