#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*311);
if(t==1){puts("4 2\n5 6 7 9");return 0;}
int bs[]={0,2,10,3,7,16,36,2,10,5};int b=bs[t-1];int n=t<5?50:100000;printf("%d %d\n",n,b);
for(int i=0;i<n;i++){long long x;if(r()%2){int k=r()%(b==2?59:b==10?18:12)+1;vector<int>d(k);for(auto&y:d)y=r()%b;if(d[0]==0)d[0]=1;for(int j=0;j<k/2;j++)d[k-1-j]=d[j];x=0;for(int y:d)x=x*b+y;if(x<0||x>1000000000000000000LL)x=r()%1000;}else x=r()%1000000000000000001ULL;if(t==2&&i<5)x=i;printf("%lld ",x);}puts("");}
