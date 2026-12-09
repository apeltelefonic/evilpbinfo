#include <cstdio>
typedef unsigned long long u;
void solve(int n,u k,int a,int b,int c){ // move n from a to c via b
 u half=1ULL<<(n-1);
 if(k==half){printf("%d %d %d\n",n,a,c);return;}
 if(k<half)solve(n-1,k,a,c,b);else solve(n-1,k-half,b,a,c);}
int main(){int n,q;scanf("%d %d",&n,&q);while(q--){u k;scanf("%llu",&k);solve(n,k,1,2,3);}}
