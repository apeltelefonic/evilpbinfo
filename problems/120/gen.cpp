#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("6\n2 3 1 1 4 0");return 0;}
int N[]={0,0,1,5,20,1000,100000,500000,500000,500000,500000};int n=N[t];printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==7)x=1;else if(t==8)x=(i==n/2)?0:(i<n/2?(n/2-i):1);else if(t==9)x=1000000;else x=rnd(t==3?0:(t<6?0:1),t<5?3:(t==6?2:(t==10?5:3)));if(t==8&&i<n/2)x=n/2-i;printf("%lld ",x);}puts("");
}
