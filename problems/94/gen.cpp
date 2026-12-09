#include <cstdio>
#include <cstdlib>
#include <random>
#include <set>
#include <utility>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*777);
 if(t==1){ puts("4 4 3\n1 2\n2 3\n3 4\n4 1"); return 0; }
 if(t==2){ puts("1 0 1"); return 0; }
 if(t==3){ puts("3 3 2\n1 2\n2 3\n1 3"); return 0; }
 int N[]={0,0,0,0,5,7,8,10,10,10,8}, K[]={0,0,0,0,3,3,4,4,3,5,6}, M[]={0,0,0,0,4,10,12,15,20,0,28};
 int n=N[t],k=K[t],m=M[t]; std::set<std::pair<int,int>> e;
 if(t==10){ for(int a=1;a<=n;a++) for(int b=a+1;b<=n;b++) e.insert({a,b}); }
 else while((int)e.size()<m){ int a=r()%n+1,b=r()%n+1; if(a==b) continue; if(a>b) std::swap(a,b); e.insert({a,b}); }
 printf("%d %d %d\n",n,(int)e.size(),k); for(auto p:e){ if(r()%2) printf("%d %d\n",p.second,p.first); else printf("%d %d\n",p.first,p.second);} }
