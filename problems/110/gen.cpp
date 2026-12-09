#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("8\n6 1 6 2 6 3 9 4");return 0;}
int N[]={0,0,1,10,100,1000,100000,200000,200000,200000,200000};int n=N[t];printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==8)x=-1000000000+i;else if(t==9)x=1000000000-i;else if(t==10)x=7;else x=rnd(-1000000000,1000000000);if(t==3)x=rnd(1,5);printf("%lld ",x);}puts("");
}
