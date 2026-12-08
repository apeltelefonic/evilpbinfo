#include <cstdio>
int main(){ int n; scanf("%d",&n); long long d1=0,d2=0,up=0;
 for(int i=0;i<n;i++) for(int j=0;j<n;j++){ long long x; scanf("%lld",&x); if(i==j) d1+=x; if(i+j==n-1) d2+=x; if(j>i) up+=x; }
 printf("%lld %lld %lld\n",d1,d2,up); }
