#include <cstdio>
#include <cmath>
int main(){ int T; scanf("%d",&T); for(int i=0;i<T;i++){ long long n; scanf("%lld",&n);
 long long k=(long long)((sqrtl(8.0L*n+1)-1)/2); while(k*(k+1)/2<n) k++; while(k>1&&(k-1)*k/2>=n) k--;
 printf("%lld%c",k,i+1==T?'\n':' '); } }
