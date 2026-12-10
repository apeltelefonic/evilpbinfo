#include <cstdio>
#include <cstring>
#include <string>
static char s[1000005];
int main(){int k;scanf("%d %s",&k,s);int n=strlen(s),keep=n-k;std::string st;for(int i=0;i<n;i++){while(k&&!st.empty()&&st.back()<s[i]){st.pop_back();k--;}st.push_back(s[i]);}st.resize(keep);puts(st.c_str());}
