#include <cstdio>
long long F[700],C[700];bool done[700];
void calc(int n){ // n<=672 handled via memo; n>666 trivial
 if(done[n])return;
 if(n>666){F[n]=n-6;C[n]=1;done[n]=1;return;}
 calc(n+7);long long v=F[n+7];calc((int)v);F[n]=F[v];C[n]=1+C[n+7]+C[v];done[n]=1;}
int main(){for(int n=680;n>=0;n--)calc(n);int q;scanf("%d",&q);while(q--){long long n;scanf("%lld",&n);if(n>666)printf("%lld 1\n",n-6);else printf("%lld %lld\n",F[n],C[n]);}}
