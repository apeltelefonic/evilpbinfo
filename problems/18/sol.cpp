#include <cstdio>
int main(){ int T; scanf("%d",&T); while(T--){ unsigned long long n; scanf("%llu",&n); int p=0; while(n>9){ unsigned long long s=0; while(n){s+=n%10;n/=10;} n=s; p++; } printf("%llu %d\n",n,p); } }
