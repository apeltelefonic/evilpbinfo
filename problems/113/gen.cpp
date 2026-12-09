#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
#include <vector>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("3 6\n1 2 3");return 0;}
int N[]={0,0,1,2,5,10,30,100,100,100,1},S[]={0,0,1,7,50,500,5000,100000,100000,100000,100000};int n=N[t];printf("%d %d\n",n,S[t]);
// distinct values
vector<int> u;while((int)u.size()<n){int x=t==2?2:(t==9?rnd(2,100000)/2*2:(t==10?3:rnd(1,t<7?S[t]:1000)));if(t==7&&u.empty())x=1;bool d=0;for(int y:u)if(y==x)d=1;if(!d)u.push_back(x);}for(int x:u)printf("%d ",x);puts("");
}
