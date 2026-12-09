#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("3 3\n...\n.#.\n...");return 0;}
int N[]={0,0,1,2,5,10,50,300,1000,1000,1000},M[]={0,0,1,3,5,20,50,700,1000,1000,1000};int n=N[t],m=M[t];printf("%d %d\n",n,m);int pc[]={0,0,0,30,20,15,10,5,3,0,2};
for(int i=0;i<n;i++){string s;for(int j=0;j<m;j++){bool b=rnd(1,100)<=pc[t];if((i==0&&j==0)||(i==n-1&&j==m-1))b=false;if(t==9&&i==n-1&&j==m-2)b=1;if(t==9&&i==n-2&&j==m-1)b=1;s+=b?'#':'.';}puts(s.c_str());}
}
