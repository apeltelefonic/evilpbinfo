#include <cstdio>
int main(){ int n,m; scanf("%d %d",&n,&m); long long best=0; int bi=0;
 for(int i=1;i<=n;i++){ long long s=0; for(int j=0;j<m;j++){ long long x; scanf("%lld",&x); s+=x; } if(bi==0||s>best){ best=s; bi=i; } }
 printf("%d %lld\n",bi,best); }
