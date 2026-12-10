#include <cstdio>
int main(){int n;scanf("%d",&n);int best=0,bp=0,cur=0;for(int i=1;i<=n;i++){long long x;scanf("%lld",&x);if(x&1)cur=0;else{cur++;if(cur>best){best=cur;bp=i-cur+1;}}}printf("%d %d\n",best,bp);}
